```log
$ yarn dev
yarn run v1.22.22
$ tsx ./src/index.ts

node:internal/modules/run_main:122
    triggerUncaughtException(
    ^
Error: Cannot find package '/.../ckbuilder/week-5/core-mol/node_modules/@ckb-js-std/bindings/index.js' imported from /.../ckbuilder/week-5/core-mol/node_modules/@ckb-js-std/core/dist/bytes/index.js
    at legacyMainResolve (node:internal/modules/esm/resolve:204:26)
    at packageResolve (node:internal/modules/esm/resolve:778:12)
    at moduleResolve (node:internal/modules/esm/resolve:854:18)
    at defaultResolve (node:internal/modules/esm/resolve:984:11)
    at nextResolve (node:internal/modules/esm/hooks:748:28)
    at resolveBase (file:///.../ckbuilder/week-5/core-mol/node_modules/tsx/dist/register-BhlKhLvV.mjs:2:11012)
    at resolveDirectory (file:///.../ckbuilder/week-5/core-mol/node_modules/tsx/dist/register-BhlKhLvV.mjs:2:12099)
    at resolveTsPaths (file:///.../ckbuilder/week-5/core-mol/node_modules/tsx/dist/register-BhlKhLvV.mjs:2:13740)
    at resolve (file:///.../ckbuilder/week-5/core-mol/node_modules/tsx/dist/register-BhlKhLvV.mjs:2:15971)
    at nextResolve (node:internal/modules/esm/hooks:748:28) {
  code: 'ERR_MODULE_NOT_FOUND'
}

Node.js v22.15.1
error Command failed with exit code 1.
info Visit https://yarnpkg.com/en/docs/cli/run for documentation about this command.
```
