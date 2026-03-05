<template>
  <el-dialog
    title="新增"
    :close-on-click-modal="false"
    v-loading="uploadLoading"
    element-loading-text="文件上传中"
    element-loading-spinner="el-icon-loading"
    :visible.sync="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
             label-width="80px">
      <el-form-item label="版本文件" prop="url">
          <el-upload
            action="#"
            class="avatar-uploader"
            :onChange="uploadImg"
            :show-file-list="false"
            :auto-upload="false">
            <el-input  v-model="dataForm.url" class="avatar"  placeholder="文件上传"></el-input>
          </el-upload>
      </el-form-item>
      <el-form-item label="版本code" prop="versionCode">
        <el-input v-model="dataForm.versionCode" placeholder="版本code"></el-input>
      </el-form-item>
      <el-form-item label="版本号">
        <el-input v-model="dataForm.version" placeholder="版本号"></el-input>
      </el-form-item>
      <el-form-item label="类型">
        <el-select v-model="dataForm.type" placeholder="类型" clearable>
          <el-option
            label="新系统app"
            value='1'>
          </el-option>
          <el-option
            label="3326app"
            value='2'>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="更新详情" prop="mobile">
        <el-input v-model="dataForm.details" placeholder="更新详情"></el-input>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import {treeDataTranslate} from '@/utils'
import axios from 'axios'
import Vue from 'vue'

export default {
  data () {
    return {
      uploadLoading:false,
      visible: false,
      roleList: [],
      dataForm: {
        url: '',
        versionCode:'',
        version: '',
        type: '1',
        details: ''
      },
      dataRule: {
        username: [
          {required: true, message: '角色名称不能为空', trigger: 'blur'}
        ],
        versionCode: [
          {required: true, message: '密码不能为空', trigger: 'blur'}
        ]
      },
      tempKey: -666666 // 临时key, 用于解决tree半选中状态项不能传给后台接口问题. # 待优化
    }
  },
  methods: {
    init () {
      this.visible = true
    },
    getRoleList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/sys/role/list'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 9999,
          'search': undefined
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.roleList = data.data.records
        } else {
          this.roleList = []
        }
        this.dataListLoading = false
      })
    },
    // 表单提交
    dataFormSubmit () {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          this.$http({
            url: this.$http.adornUrl('api/auth/appUpgrade/add'),
            method: 'post',
            data: this.$http.adornData({
              'url': this.dataForm.url,
              'versionCode': this.dataForm.versionCode,
              'version': this.dataForm.version,
              'details': this.dataForm.details,
              'type': this.dataForm.type
            })
          }).then(({data}) => {
            if (data && data.code === 0) {
              this.$message({
                message: '操作成功',
                type: 'success',
                duration: 1500,
                onClose: () => {
                  this.visible = false
                  this.$emit('refreshDataList')
                }
              })
            } else {
              this.$message.error(data.msg)
            }
          })
        }
      })
    },
    uploadImg (e, fileList) {
      this.uploadLoading = true
      const file = e.raw // <- 这里是直接上传的
      // 大小
      const params = new FormData()
      params.append('file', file)
      axios.post(this.$http.adornUrl('api/auth/file/upload'), params, {
        headers: {
          'Content-Type': 'multipart/form-data;',
          'Authorization': Vue.cookie.get('token')
        }
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.uploadLoading = false
          this.pictureDisable = true
          this.dataForm.url = data.data
          this.$message({
            message: '操作成功',
            type: 'success',
            duration: 1500
          })
        } else {
          this.uploadLoading = false
          this.$message.error(data.msg)
        }
      })
    },
  }
}
</script>
