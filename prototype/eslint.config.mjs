import withNuxt from './.nuxt/eslint.config.mjs'
import vue from 'eslint-plugin-vue'

export default withNuxt({ ignores: ['**/generated/**'] }).insertBefore('nuxt/disables/routes', ...vue.configs['flat/recommended'])
