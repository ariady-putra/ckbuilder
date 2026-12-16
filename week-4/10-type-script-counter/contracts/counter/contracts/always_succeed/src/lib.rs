#![cfg_attr(not(feature = "library"), no_std)]
#![allow(special_module_name)]
#![allow(unused_attributes)]
#[cfg(feature = "library")]
mod main;
#[cfg(feature = "library")]
pub use main::program_entry;

extern crate alloc;

pub enum LogLevel {
    ERROR,
    WARN,
    INFO,
}

pub fn log(level: LogLevel, message: &str) {
    let log_level = match level {
        LogLevel::ERROR => "ERROR",
        LogLevel::WARN => "WARN",
        LogLevel::INFO => "INFO",
    };

    ckb_std::debug!("[{log_level}] always_succeed: {message}");
}
