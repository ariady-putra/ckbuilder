#![cfg_attr(not(any(feature = "library", test)), no_std)]
#![cfg_attr(not(test), no_main)]

use core::str::from_utf8;

use always_succeed::{LogLevel, log};
use ckb_std::high_level::load_script;

#[cfg(any(feature = "library", test))]
extern crate alloc;

#[cfg(not(any(feature = "library", test)))]
ckb_std::entry!(program_entry);
#[cfg(not(any(feature = "library", test)))]
// By default, the following heap configuration is used:
// * 16KB fixed heap
// * 1.2MB(rounded up to be 16-byte aligned) dynamic heap
// * Minimal memory block in dynamic heap is 64 bytes
// For more details, please refer to ckb-std's default_alloc macro
// and the buddy-alloc alloc implementation.
ckb_std::default_alloc!(16384, 1258306, 64);

#[repr(i8)]
enum Error {
    FailedToLoadScript,
    FailedToConvertScriptArgsToStr,
}

fn throw(err: Error, msg: &str) -> i8 {
    log(LogLevel::ERROR, msg);
    i8::MAX - err as i8
}

macro_rules! throw {
    ($err:expr, $msg:expr) => {
        return throw($err, $msg)
    };
}

pub fn program_entry() -> i8 {
    let script = match load_script() {
        Ok(script) => script,
        _ => throw!(Error::FailedToLoadScript, "Failed to load_script"),
    };

    let args = script.args().raw_data();
    if !args.is_empty() {
        let msg = match from_utf8(&args) {
            Ok(msg) => msg,
            _ => throw!(
                Error::FailedToConvertScriptArgsToStr,
                "Failed to convert script.args to string"
            ),
        };
        log(LogLevel::INFO, msg);
    }

    0
}
