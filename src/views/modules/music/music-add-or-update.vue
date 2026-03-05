<template>
  <el-dialog
    :title="!dataForm.productId ? '新增' : '修改'"
    :close-on-click-modal="false"
    :visible.sync="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
             label-width="80px">
      <el-form-item label="产品代码" prop="productCode">
        <el-input v-model="dataForm.productCode" placeholder="产品代码"></el-input>
      </el-form-item>
      <el-form-item label="产品名称" prop="productName">
        <el-input v-model="dataForm.productName" placeholder="产品名称"></el-input>
      </el-form-item>
      <el-form-item label="信号类型" prop="signalType">
        <el-input v-model="dataForm.signalType" placeholder="信号类型"></el-input>
      </el-form-item>
      <el-form-item label="产品类型">
        <el-select v-model="dataForm.productTypeId" placeholder="选择设备类型" clearable>
          <el-option
            v-for="item in typeList"
            :key="item.id"
            :label="item.productTypeName"
            :value="item.id">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="红外产品类型" v-if="IRShow&!RFShow">
        <el-select v-model="dataForm.relationDeviceTypeId" placeholder="选择设备类型" clearable >
          <el-option
            v-for="item in IRList"
            :key="item.id"
            :label="item.deviceName"
            :value="item.id">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="射频产品类型" v-if="!IRShow&RFShow">
        <el-select v-model="dataForm.relationDeviceTypeId" placeholder="选择设备类型" clearable >
          <el-option
            v-for="item in RFList"
            :key="item.id"
            :label="item.deviceName"
            :value="item.id">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="物模型对象" prop="thingModel">
        <el-input v-model="dataForm.thingModel" placeholder="物模型对象" type="textarea" :rows="6"></el-input>
      </el-form-item>
      <el-form-item label="上传图片">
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
        productId: 0,
        productCode: '',
        productName: '',
        signalType: '',
        relationDeviceTypeId: '',
        productType: '',
        productSecret: '',
        thingModel: '',
        imagesUrl: '',
        createTime: '',
        updateTime: ''
      },
      typeList: [],
      RFList: [],
      IRList: [],
      otherList: [],
      IRShow: false,
      RFShow: false,
      dataRule: {
        productCode: [
          {required: true, message: '产品代码不能为空', trigger: 'blur'}
        ],
        productName: [
          {required: true, message: '产品名称不能为空', trigger: 'blur'}
        ],
        signalType: [
          {required: true, message: '信号类型不能为空', trigger: 'blur'}
        ],
        relationDeviceTypeId: [
          {required: true, message: '关联设备类型不能为空', trigger: 'blur'}
        ],
        productType: [
          {required: true, message: '产品类型不能为空', trigger: 'blur'}
        ],
        productSecret: [
          {required: true, message: '产品秘钥不能为空', trigger: 'blur'}
        ],
        thingModel: [
          {required: true, message: '物模型对象不能为空', trigger: 'blur'}
        ],
        imagesUrl: [
          {required: true, message: '产品图片不能为空', trigger: 'blur'}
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
  mounted () {
    this.getTypeList()
    this.getIRTypeList()
    this.getRFTypeList()
  },
  methods: {
    init (row) {
      if (row === 'IR') {
        this.IRShow = true
        this.RFShow = false
      } else if (row === 'RF') {
        this.IRShow = false
        this.RFShow = true
      } else {
        this.IRShow = false
        this.RFShow = false
      }
      if (row !== undefined) {
        this.dataForm.productId = row.productId || 0
      }
      this.visible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].resetFields()
        this.dataForm.imagesUrl = undefined
        if (this.dataForm.productId) {
          this.dataForm.productCode = row.productCode
          this.dataForm.productName = row.productName
          this.dataForm.signalType = row.signalType
          this.dataForm.relationDeviceTypeId = row.relationDeviceTypeId
          this.dataForm.productType = row.productType
          this.typeList.filter(item => {
            if (this.dataForm.productType === item.productType) {
              this.dataForm.productTypeId = item.id
            }
          })
          this.dataForm.productSecret = row.productSecret
          this.dataForm.thingModel = JSON.stringify(row.thingModel, null, 4)
          this.dataForm.imagesUrl = row.imagesUrl
        }
      })
    },
    getRFTypeList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/rf_device_type/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': undefined
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.RFList = data.data.records
        } else {
          this.RFList = []
        }
      })
    },
    getIRTypeList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/ir_device_type/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': undefined
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.IRList = data.data.records
        } else {
          this.RFList = []
        }
      })
    },
    getTypeList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/product_type/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': undefined
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.typeList = data.data.records
        } else {
          this.typeList = []
        }
      })
    },
    // 表单提交
    dataFormSubmit () {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          this.$http({
            url: this.$http.adornUrl(`api/auth/product/${!this.dataForm.productId ? 'add' : 'edit'}`),
            method: 'post',
            data: this.$http.adornData({
              'productId': this.dataForm.productId || undefined,
              'productCode': this.dataForm.productCode,
              'productName': this.dataForm.productName,
              'signalType': this.dataForm.signalType,
              'productTypeId': this.dataForm.productTypeId,
              'productSecret': this.dataForm.productSecret,
              'relationDeviceTypeId': this.dataForm.relationDeviceTypeId,
              'thingModel': JSON.stringify(this.dataForm.thingModel),
              'imagesUrl': this.dataForm.imagesUrl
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
            this.dataForm.imagesUrl = data.data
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
