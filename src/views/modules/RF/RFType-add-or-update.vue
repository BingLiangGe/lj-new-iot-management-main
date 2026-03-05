<template>
  <el-dialog
    :title="!dataForm.id ? '新增' : '修改'"
    :close-on-click-modal="false"
    :visible.sync="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
             label-width="80px">
      <el-form-item label="类型名称" >
        <el-input v-model="dataForm.deviceName" placeholder="类型名称"></el-input>
      </el-form-item>
      <el-form-item label="品牌" >
        <el-select v-model="dataForm.brandIds" placeholder="选择品牌" clearable multiple>
          <el-option
            v-for="item in brandList"
            :key="item.id"
            :label="item.brandName"
            :value="item.id">
          </el-option>
        </el-select>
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
        productId: 0,
        deviceName: '',
        brandIds: ''
      },
      brandList: [],
      dataRule: {
        deviceName: [
          {required: true, message: '名称不能为空', trigger: 'blur'}
        ]
      }
    }
  },
  mounted () {
    this.getBrandList()
  },
  methods: {
    init (row) {
      this.dataForm.id = row === undefined ? 0: row.id
      this.visible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].resetFields()
        if (this.dataForm.id) {
          this.dataForm.deviceName = row.deviceName
          this.dataForm.brandIds = JSON.parse(row.brandIds)
        }
      })
    },
    getBrandList () {
      this.$http({
        url: this.$http.adornUrl(`api/auth/rf_brand/page`),
        method: 'get',
        data: this.$http.adornData({
          'current': 1,
          'size': 999
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.brandList = data.data.records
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
            url: this.$http.adornUrl(`api/auth/rf_device_type/${this.dataForm.id ? 'edit' : 'add'}`),
            method: 'post',
            data: this.$http.adornData({
              'id': this.dataForm.id || undefined,
              'typeName': this.dataForm.deviceName,
              'brandIds': JSON.stringify(this.dataForm.brandIds)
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
