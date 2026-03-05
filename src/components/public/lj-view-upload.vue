<!-- lj-view-upload -->
<!-- 2021-06-07 13:03 -->
<template>
  <ul class="lj-view-upload">
    <li
      class="lj-view-upload__preview animated"
      v-for="(item, index) in list"
      :key="item.uid"
      :ref="`list-${index}`"
      :class="[ item.remove ? 'fadeOutDown' : 'fadeInDown' ]"
      :style="{ animationDelay: item.delay }">
      <el-image :src="item[urlAsName]" :preview-src-list="[item[urlAsName]]" :z-index="999999999999999"/>
      <p @click="closeImage(item, index)">
        <lj-view-icon name="error"/>
      </p>
    </li>
    <li class="lj-view-upload__upload" :style="{ '--bg-color': uploadBgColor }" key="upload"
        v-show="_maxCount > list.length && !loading">
      <input ref="upload" type="file" :accept="accept" :multiple="multiple" title="" @change="changeUploadFile"/>
      <div class="lj-view-upload__upload--text">
        <lj-view-icon name="plus" size="30"/>
        <p>请上传{{ _isFileType }}</p>
      </div>
    </li>
    <li class="lj-view-upload__upload" :style="{ '--bg-color': uploadBgColor }" key="upload-loading" v-show="loading">
      <div class="loading">
        <lj-view-icon name="loading"/>
      </div>
    </li>
  </ul>
</template>

<script>
import http from '@/utils/http'

/**
 * upload 图片上传
 * @description 该组件用于上传图片场景
 * @property { String } name 回传回去的值
 * @property { Array } value 预览列表
 * @property { Boolean } accept 文件类型
 * @property { String } urlAsName 文件key值
 * @property { String } uploadBgColor 上传组件背景颜色
 * @property { Boolean } multiple 是否可多图上传
 * @property { Number } size 单个文件大小
 * @property { Number } limit 多图上传模式下 一次最多选择几张上传
 * @property { Number } maxCount 最多可上传几张图片
 * @property { Boolean } closeImageNext 是否自定义删除文件
 * @example <lj-view-upload />
 */
export default {
  name: 'lj-view-upload',
  props: {
    name: String,
    value: {
      type: [Array, String],
      default: () => ([])
    },
    pkId: [String, Number],
    uploadType: String,
    accept: {
      type: String,
      default: 'image/png,image/jpg,image/jpeg,image/webp,image/gif,image/image,image/bmp'
    },
    urlAsName: {
      type: String,
      default: 'url'
    },
    uploadBgColor: {
      type: String,
      default: '#fff'
    },
    multiple: Boolean,
    size: {
      type: Number,
      default: 5
    },
    limit: {
      type: Number,
      default: 9
    },
    maxCount: {
      type: [Number, String],
      default: 999
    },
    closeImageNext: Boolean,
    autoUpload: Boolean
  },
  computed: {
    // 单个文件大小约束
    _size () {
      return this.size * 1024 * 1024
    },
    // 上传文件总数
    _maxCount () {
      if (typeof this.maxCount === 'number') return this.maxCount
      return isNaN(Number(this.maxCount)) ? 999 : parseInt(this.maxCount)
    },
    // 判断文件类型
    _isFileType () {
      if (this.accept.includes('image')) return '图片'
      return '文件'
    }
  },
  data () {
    const formAtVal = this.formAtVal()
    return {
      list: formAtVal,
      loading: false
    }
  },
  watch: {
    // 监听传进来的列表
    value (now) {
      if (now !== null && now.length !== this.list.length) {
        this.list = this.formAtVal()
      }
    }
  },
  methods: {
    formAtVal () {
      if (!this.value || !this.value.length) return []
      // 为字符串时直接返回格式化数组
      if (typeof this.value === 'string') {
        return [
          this.publicData({
            item: this.value,
            file: this.value,
            index: 0,
            time: Date.now()
          })
        ]
      }
      // 为数组时格式化数据
      return this.value.map((item, index) => {
        const time = Date.now()
        return this.publicData({item, file: item, index, time})
      })
    },
    // 公共数据
    publicData ({item, time, file, index}) {
      return {
        uid: time * (index + 1) + 1,
        time,
        delay: (index * 0.1) + 0.1 + 's',
        remove: false,
        file,
        [this.urlAsName]: item
      }
    },
    // 上传图片
    async changeUploadFile (e) {
      let files = [...e.target.files].filter(item => item.size / 1024 / 1024 <= this._size)
      let result = []
      if (this.autoUpload && (this.limit === 1 || !this.multiple || this.maxCount === 1)) this.loading = true
      if (this.multiple) { // 多选状态
        // 获取剩余文件空位
        const maxCount = this._maxCount - this.list.length
        // 判断当前文件空位是否小于等于当次上传的文件数量
        const count = maxCount <= files.length ? maxCount : files.length
        // 放入文件
        for (let i = 0; i < count; i++) {
          const time = Date.now()
          const data = this.publicData({
            item: this.autoUpload && this.uploadType ? await this.autoUploadFile(files[i]) : URL.createObjectURL(files[i]),
            file: files[i],
            time,
            index: i
          })
          this.list.push(data)
          result.push(data)
        }
      } else {
        if (files.length) {
          const time = Date.now()
          const data = this.publicData({
            item: this.autoUpload && this.uploadType ? await this.autoUploadFile(files[0]) : URL.createObjectURL(files[0]),
            file: files[0],
            time,
            index: 0
          })
          this.list.push(data)
          result.push(data)
        }
      }

      this.$refs.upload.value = ''
      this.$emit('change', {name: this.name, files: this.list, result})
      this.$emit('input', this.list.map(item => item[this.urlAsName]))
    },
    // 删除图片
    closeImage (item, index) {
      item.remove = true
      item.delay = 0
      this.$refs[`list-${index}`][0].addEventListener('animationend', () => {
        if (this.closeImageNext) {
          this.$emit('close', {
            index,
            file: item,
            name: this.name,
            next: () => {
              this.list.splice(index, 1)
              this.$emit('input', this.list)
            }
          })
        } else {
          this.list.splice(index, 1)
          this.$emit('close', {index, name: this.name, file: item})
          this.$emit('input', this.list.map(item => item[this.urlAsName]))
        }
      }, false)
    },
    // 自动上传
    async autoUploadFile (file) {
      let url = ''
      const formData = new FormData()
      formData.append('file', file)
      formData.append('pkId', this.pkId)
      switch (this.uploadType) {
        case 'lj-product':
          url = 'ljproduct/uploadCoverUrl'
          break
        case 'ali':
          url = 'aliiot/product/uploadCoverUrl'
          break
        case 'lj-device':
          url = 'ljdeviceType/uploadCoverUrl'
          break
        default:
          return
      }
      const result = await http({
        url,
        data: formData,
        isFormData: true,
        method: 'post'
      })
      if (result.code === '200') {
        this.loading = false
        return [result.data, `t=${Date.now()}`].join('?')
      } else {
        return await this.autoUploadFile(file)
      }
    }
  }
}
</script>

<style scoped lang="scss">

.lj-view-upload {
  display: grid;
  grid-template-columns: repeat(auto-fill, 148px);
  grid-gap: 10px;

  &__preview {
    height: 148px;
    border: 1px solid $--border-color-base;
    box-shadow: 0 0 10px lighten(#000, 95%);
    border-radius: $--border-radius-base;
    overflow: hidden;
    position: relative;
    animation-duration: .5s !important;
    @include flex(center, center);

    p {
      position: absolute;
      top: 5px;
      right: 5px;
      z-index: 3;
      cursor: pointer;

      .lj-icon {
        color: $--color-danger;
        font-size: 22px;
        transition: .3s linear;

        &:hover {
          color: darken($--color-danger, 15%);
        }
      }
    }

    &:hover {
      box-shadow: none;
      border-color: $--color-primary;
    }
  }

  &__upload {
    height: 148px;
    position: relative;
    overflow: hidden;
    border: 1px dashed $--border-color-base;
    border-radius: $--border-radius-base;
    box-shadow: 0 0 10px lighten(#000, 95%);
    transition: .3s linear;
    color: $--color-info;
    background: var(--bg-color, #fff);
    @include flex(center, center);

    .lj-icon {
      color: $--color-info;
      transition: .3s linear;
    }

    input[type=file], &--text {
      width: 100%;
      height: 100%;
      display: block;
    }

    input[type=file] {
      opacity: 0;
      position: absolute;
      top: 0;
      left: 0;
      z-index: 9;
      cursor: pointer;
    }

    .loading .lj-icon {
      font-size: 30px;
      color: $--color-info;
    }

    &--text {
      @include flex(center, center, column);
      font-size: $--font-size-base;
    }

    &:hover {
      border-color: $--color-primary;
      color: $--color-primary;
      box-shadow: 0 0 10px lighten(#000, 98%);

      .lj-icon {
        color: $--color-primary;
      }
    }
  }
}
</style>
