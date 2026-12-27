export default [
 {files:['tools/toolchain/*.cjs'],languageOptions:{ecmaVersion:'latest',sourceType:'commonjs',globals:{require:'readonly',__dirname:'readonly',__filename:'readonly',process:'readonly',console:'readonly',Buffer:'readonly'}},rules:{'no-undef':'error','no-unused-vars':['error',{argsIgnorePattern:'^_'}],'no-unreachable':'error'}},
 {files:['tools/toolchain/*.mjs'],languageOptions:{ecmaVersion:'latest',sourceType:'module',globals:{process:'readonly',console:'readonly',Buffer:'readonly'}},rules:{'no-undef':'error','no-unused-vars':['error',{argsIgnorePattern:'^_'}],'no-unreachable':'error'}}
]
