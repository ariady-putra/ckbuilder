#!/bin/bash

cargo generate gh:cryptape/ckb-script-templates workspace --name $1
cd $1

make generate CRATE=$1

replace() {
  local file="$1"
  local expected="$2"
  local replacement="$3"
  local line
  local trimmed
  local tmp

  tmp=$(mktemp "${file}.XXXXXX") || return 1

  while IFS= read -r line || [[ -n "$line" ]]; do
    trimmed="${line#"${line%%[!$' \t']*}"}"

    if [[ "$trimmed" == "$expected" ]]; then
      printf '%s%s\n' "${line%"$trimmed"}" "$replacement"
    else
      printf '%s\n' "$line"
    fi
  done < "$file" > "$tmp" || {
    rm -f "$tmp"
    return 1
  }

  mv -- "$tmp" "$file"
}

replace Makefile \
  'CUSTOM_RUSTFLAGS := -C debug-assertions' \
  'CUSTOM_RUSTFLAGS := -C debug-assertions -C link-arg=-nostartfiles -C link-arg=-nodefaultlibs'

replace Makefile \
  'RUSTFLAGS="-C instrument-coverage --cfg=coverage" \' \
  'RUSTFLAGS="-C link-arg=-nostartfiles -C link-arg=-nodefaultlibs -C instrument-coverage --cfg=coverage" \'

replace Makefile \
  'RUSTFLAGS="-C instrument-coverage" \' \
  'RUSTFLAGS="-C instrument-coverage -C link-arg=-nostartfiles -C link-arg=-nodefaultlibs" \'

mkdir .cargo
cat > .cargo/config.toml <<'EOF'
[target.riscv64imac-unknown-none-elf]
linker = "riscv64-unknown-elf-gcc"
rustflags = ["-C", "link-arg=-nostartfiles", "-C", "link-arg=-nodefaultlibs"]
EOF

mkdir .vscode
cat > .vscode/settings.json <<'EOF'
{
  "rust-analyzer.cargo.target": "riscv64imac-unknown-none-elf",
  "rust-analyzer.cargo.allTargets": false,
}
EOF

cat > debug.sh <<'EOF'
#!/bin/bash
CONTRACT=$(basename "$PWD")
make build
cargo test -- --nocapture
ckb-debugger --bin build/release/${CONTRACT}
EOF
chmod +x debug.sh

cat > deploy.sh <<'EOF'
#!/bin/bash
CONTRACT=$(basename "$PWD")
offckb deploy \
  --target build/release/${CONTRACT} \
  --network devnet \
  --privkey 0x6109170b275a09ad54877b82f7d9930f88cab5717d484fb4741ae9d1dd078cd6 \
  -o deployment
EOF
chmod +x deploy.sh

code .
