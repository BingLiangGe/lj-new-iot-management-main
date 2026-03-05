<template>
  <el-dialog
    :title="!dataForm.id ? '新增' : '修改'"
    :close-on-click-modal="false"
    :visible.sync="visible"
  >
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
             label-width="80px">
      <el-form-item label="父ID">
        <el-input v-model="dataForm.parentId" placeholder="父ID"></el-input>
      </el-form-item>
      <el-form-item label="设备类别代码" prop="productType">
        <el-input v-model="dataForm.productType" placeholder="设备类别代码"></el-input>
      </el-form-item>
      <el-form-item label="设备类型名称" prop="productTypeName">
        <el-input v-model="dataForm.productTypeName" placeholder="设备类型名称"></el-input>
      </el-form-item>
      <el-form-item label="上传图片" prop="imagesUrl">
        <el-upload
          action="#"
          class="avatar-uploader"
          :onChange="uploadImg"
          :show-file-list="false"
          :auto-upload="false">
          <img v-if="dataForm.imagesUrl!==undefined" :src="dataForm.imagesUrl" class="avatar">
          <i v-else class="el-icon-plus avatar-uploader-icon"></i>
        </el-upload>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import axios from 'axios'
import Vue from 'vue'

export default {
  data () {
    return {
      visible: false,
      dataForm: {
        id: 0,
        parentId: '',
        prductPrefix: '',
        productTypeRay: '',
        productType: '',
        productTypeName: '',
        productTypeAlias: '',
        imagesUrl: '',
        createTime: '',
        updateTime: '',
        pictureDisable: false
      },
      dataRule: {
        parentId: [
          {required: true, message: '父ID不能为空', trigger: 'blur'}
        ],
        prductPrefix: [
          {required: true, message: '产品ID前缀[16进制字符串]不能为空', trigger: 'blur'}
        ],
        productTypeRay: [
          {required: true, message: '层级射线不能为空', trigger: 'blur'}
        ],
        productType: [
          {required: true, message: '设备类别代码不能为空', trigger: 'blur'}
        ],
        productTypeName: [
          {required: true, message: '设备类型名称不能为空', trigger: 'blur'}
        ],
        productTypeAlias: [
          {required: true, message: '别名不能为空', trigger: 'blur'}
        ],
        imagesUrl: [
          {required: true, message: '类型图片不能为空', trigger: 'blur'}
        ],
        createTime: [
          {required: true, message: '创建时间不能为空', trigger: 'blur'}
        ],
        updateTime: [
          {required: true, message: '更新时间不能为空', trigger: 'blur'}
        ]
      }
    }
  },
  methods: {
    init (row) {
      this.dataForm.id = row === undefined ? 0: row.id
      this.visible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].resetFields()
        if (this.dataForm.id) {
          this.dataForm.parentId = row.parentId
          this.dataForm.prductPrefix = row.prductPrefix
          this.dataForm.productType = row.productType
          this.dataForm.productTypeName = row.productTypeName
          this.dataForm.productTypeAlias = row.productTypeAlias
          this.dataForm.imagesUrl = row.imagesUrl
        }
      })
    },
    // 表单提交
    dataFormSubmit () {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          this.$http({
            url: this.$http.adornUrl(`api/auth/product_type/${!this.dataForm.id ? 'add' : 'edit'}`),
            method: 'post',
            data: this.$http.adornData({
              'id': this.dataForm.id || undefined,
              'parentId': this.dataForm.parentId,
              'productType': this.dataForm.productType,
              'productTypeName': this.dataForm.productTypeName,
              'productTypeAlias': this.dataForm.productTypeAlias,
              'imagesUrl': this.dataForm.imagesUrl
            })
          }).then(({data}) => {
            if (data && data.code === 0) {
              this.visible = false
              this.$emit('refreshDataList')
              this.$message({
                message: '操作成功',
                type: 'success',
                duration: 1500
              })
            } else {
              this.$message.error(data.msg)
            }
          })
        }
      })
    },
    uploadImg (e, fileList) {
      const file = e.raw // <- 这里是直接上传的
      // 大小
      const size = file.size / 1024 / 1024 / 2
      if (!(
        file.type === 'image/png' ||
        file.type === 'image/gif' ||
        file.type === 'image/jpg' ||
        file.type === 'image/jpeg'
      )) {
        this.$notify.warning({
          title: '警告',
          message:
            '请上传格式为image/png, image/gif, image/jpg, image/jpeg的图片'
        })
      } else if (size > 2) {
        this.$notify.warning({
          title: '警告',
          message: '图片大小必须小于2M'
        })
      } else {
        const params = new FormData()
        params.append('file', file)
        axios.post(this.$http.adornUrl('api/auth/file/upload'), params, {
          headers: {
            'Content-Type': 'multipart/form-data;',
            'Authorization': Vue.cookie.get('token')
          }
        }).then(({data}) => {
          if (data && data.code === 0) {
            this.pictureDisable = true
            this.dataForm.imagesUrl = data.data;
            this.$message({
              message: '操作成功',
              type: 'success',
              duration: 1500
            })
          } else {
            this.$message.error(data.msg)
          }
        })
      }
    }
  }
}
</script>

<style>
.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.avatar-uploader .el-upload:hover {
  border-color: #409EFF;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}

.avatar {
  width: 178px;
  height: 178px;
  display: block;
}
</style>
