<template>
  <el-dialog
    :title="!dataForm.id ? '新增' : '修改'"
    :close-on-click-modal="false"
    :visible.sync="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
             label-width="80px">
      <el-form-item label="模型名称" >
        <el-input v-model="dataForm.modelName" placeholder="模型名称"></el-input>
      </el-form-item>
      <el-form-item label="射频类型" >
        <el-select v-model="dataForm.deviceTypeId" placeholder="选择射频类型" clearable @change="typeChange">
          <el-option
            v-for="item in typeList"
            :key="item.id"
            :label="item.deviceName"
            :value="item.id">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="射频品牌" >
        <el-select v-model="dataForm.deviceBrandId" placeholder="选择射频品牌" clearable>
          <el-option
            v-for="item in brandList"
            :key="item.brandId"
            :label="item.brandName"
            :value="item.brandId">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="编码类型" >
        <el-input v-model="dataForm.codeType" placeholder="编码类型"></el-input>
      </el-form-item>
      <el-form-item label="头数据" >
        <el-input v-model="dataForm.headData" placeholder="头数据"></el-input>
      </el-form-item>
      <el-form-item label="开始零长时间" >
        <el-input v-model="dataForm.startZeroTime" placeholder="开始零长时间" type="number"></el-input>
      </el-form-item>
      <el-form-item label="单位时间（微秒）" >
        <el-input v-model="dataForm.unitTime" placeholder="单位时间（微秒）" type="number"></el-input>
      </el-form-item>
      <el-form-item label="发送组数" >
        <el-input v-model="dataForm.sentCount" placeholder="发送组数" type="number"></el-input>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import qs from 'qs'

export default {
  data () {
    return {
      visible: false,
      dataForm: {
        id:0,
        modelName:'',
        deviceTypeId:0,
        deviceBrandId:0,
        codeType:'',
        headData:'',
        startZeroTime:'',
        unitTime:'',
        sentCount:''
      },
      typeList: [],
      brandList:[],
      dataRule: {
        deviceName: [
          {required: true, message: '名称不能为空', trigger: 'blur'}
        ]
      }
    }
  },
  mounted () {
    this.getTypeList()
  },
  methods: {
    init (row) {
      this.dataForm.id = row === undefined ? 0: row.id
      this.visible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].resetFields()
        if (this.dataForm.id) {
          this.dataForm.modelName = row.modelName
          this.dataForm.deviceTypeId = row.deviceTypeId
          this.dataForm.headData = row.headData
          this.dataForm.sentCount = row.sentCount
          this.dataForm.startZeroTime = row.startZeroTime
          this.dataForm.unitTime = row.unitTime
          this.dataForm.codeType = row.codeType
          this.dataForm.deviceBrandId = row.brandId
        }
      })
    },
    getBrandList (val) {
      this.$http({
        url: this.$http.adornUrl(`api/auth/rf_brand_type/list?deviceTypeId=`+val),
        method: 'get'
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.brandList = data.data
          console.log(this.brandList)
        } else {
          this.$message.error(data.msg)
        }
      })
    },
    // 表单提交
    dataFormSubmit (){
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          this.$http({
            url: this.$http.adornUrl(`api/auth/rf_model/${this.dataForm.id ? 'edit' : 'add'}`),
            method: 'post',
            data: this.$http.adornData({
              'id': this.dataForm.id || undefined,
              'modelName': this.dataForm.modelName,
              'codeType': this.dataForm.codeType,
              'deviceBrandId': this.dataForm.deviceBrandId,
              'deviceTypeId': this.dataForm.deviceTypeId,
              'headData': this.dataForm.headData,
              'startZeroTime': this.dataForm.startZeroTime,
              'unitTime': this.dataForm.unitTime,
              'sentCount': this.dataForm.sentCount
            })
          }).then(({data}) => {
            if (data && data.code === 0) {
              this.visible = false
              this.$emit('refreshDataList')
              this.$message({
                message: '操作成功',
                type: 'success',
                duration: 500
              })
            } else {
              this.$message.error(data.msg)
            }
          })
        }
      })
    },
    getTypeList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/rf_device_type/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.typeList = data.data.records
        } else {
          this.typeList = []
        }
      })
    },
    typeChange(val){
       if(val===null){
         val = 0
       }
       this.getBrandList(val)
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
