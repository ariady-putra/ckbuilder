use ckb_testtool::{
    ckb_error::Error,
    ckb_types::{
        bytes::Bytes,
        core::{Cycle, TransactionView},
    },
    context::Context,
};
use std::env;
use std::fs;
use std::path::PathBuf;
use std::str::FromStr;

#[cfg(test)]
mod tests;

// The exact same Loader code from capsule's template, except that
// now we use MODE as the environment variable
const TEST_ENV_VAR: &str = "MODE";

pub enum TestEnv {
    Debug,
    Release,
}

impl FromStr for TestEnv {
    type Err = &'static str;

    fn from_str(s: &str) -> Result<Self, Self::Err> {
        match s.to_lowercase().as_str() {
            "debug" => Ok(TestEnv::Debug),
            "release" => Ok(TestEnv::Release),
            _ => Err("no match"),
        }
    }
}

pub struct Loader(PathBuf);

impl Default for Loader {
    fn default() -> Self {
        let test_env = match env::var(TEST_ENV_VAR) {
            Ok(val) => val.parse().expect("test env"),
            Err(_) => TestEnv::Release,
        };
        Self::with_test_env(test_env)
    }
}

impl Loader {
    fn with_test_env(env: TestEnv) -> Self {
        let load_prefix = match env {
            TestEnv::Debug => "debug",
            TestEnv::Release => "release",
        };
        let mut base_path = match env::var("TOP") {
            Ok(val) => {
                let mut base_path: PathBuf = val.into();
                base_path.push("build");
                base_path
            }
            Err(_) => {
                let mut base_path = PathBuf::new();
                // cargo may use a different cwd when running tests, for example:
                // when running debug in vscode, it will use workspace root as cwd by default,
                // when running test by `cargo test`, it will use tests directory as cwd,
                // so we need a fallback path
                base_path.push("build");
                if !base_path.exists() {
                    base_path.pop();
                    base_path.push("..");
                    base_path.push("build");
                }
                base_path
            }
        };

        base_path.push(load_prefix);
        Loader(base_path)
    }

    pub fn load_binary(&self, name: &str) -> Bytes {
        let mut path = self.0.clone();
        path.push(name);
        let result = fs::read(&path);
        if result.is_err() {
            panic!("Binary {path:?} is missing!");
        }
        result.unwrap().into()
    }
}

// This helper method runs Context::verify_tx, but in case error happens,
// it also dumps current transaction to failed_txs folder.
pub fn verify_and_dump_failed_tx(
    context: &Context,
    tx: &TransactionView,
    max_cycles: u64,
) -> Result<Cycle, Error> {
    let result = context.verify_tx(tx, max_cycles);
    if result.is_err() {
        let mut path = env::current_dir().expect("current dir");
        path.push("failed_txs");
        std::fs::create_dir_all(&path).expect("create failed_txs dir");
        let mock_tx = context.dump_tx(tx).expect("dump failed tx");
        let json = serde_json::to_string_pretty(&mock_tx).expect("json");
        path.push(format!("0x{:x}.json", tx.hash()));
        println!("Failed tx written to {path:?}");
        std::fs::write(path, json).expect("write");
    }
    result
}

pub fn encode(field_vals: &[&[u8]]) -> Vec<u8> {
    let field_cnt = field_vals.len();
    let mut field_lens = Vec::with_capacity(field_cnt);
    let mut total_len = 0;

    for i in 0..field_cnt {
        let field_len = field_vals[i].len();
        field_lens.push(field_len);
        total_len += field_len;
    }

    let mut byte_scheme = 1;
    let mut header_len;
    loop {
        header_len = 1 + (field_cnt + 1) * byte_scheme;

        if header_len + total_len < 256_usize.pow(byte_scheme as u32) {
            break;
        } else {
            byte_scheme += 1;
        }

        if byte_scheme >= 8 {
            // due to riscv64imac-unknown-none-elf usize limit
            panic!("Too large to encode!");
        }
    }

    let mut offsets = Vec::with_capacity(field_cnt + 1);
    offsets.push(header_len);

    for field_len in field_lens {
        offsets.push(offsets.last().unwrap() + field_len);
    }

    let mut encoded = Vec::with_capacity(1 + offsets.len() * byte_scheme + total_len);
    encoded.push(byte_scheme as u8);
    for offset in offsets {
        for i in 0..byte_scheme {
            encoded.push(((offset >> (i * 8)) & 0xFF) as u8);
        }
    }
    for val in field_vals {
        encoded.extend_from_slice(val);
    }

    encoded
}
