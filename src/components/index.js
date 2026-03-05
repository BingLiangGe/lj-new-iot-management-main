import LjViewUpload from './public/lj-view-upload'

const components = {
  LjViewUpload
}

const install = Vue => {
  Object.keys(components).forEach(key => {
    Vue.component(key, components[key])
  })
}

export default {
  v: '1.0.0',
  ...components,
  install
}
