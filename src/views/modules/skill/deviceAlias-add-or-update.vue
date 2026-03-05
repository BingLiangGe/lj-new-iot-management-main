<template>
  <el-dialog
    :title="!dataForm.id ? '新增' : '修改'"
    :close-on-click-modal="false"
    :visible.sync="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="80px">
      <el-form-item label="属性类型">
        <el-select v-model="dataForm.attrType" placeholder="选择属性类型" clearable @change="attrSelect">
          <el-option key="device" label="设备" value="device"></el-option>
          <el-option key="room" label="房间" value="room"></el-option>
          <el-option key="entity" label="实体" value="entity"></el-option>
          <el-option key="scene" label="场景" value="scene"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="实体名称" prop="entityName" >
        <el-input v-model="dataForm.entityName" placeholder="实体名称" width="20px"></el-input>
      </el-form-item>
      <el-form-item label="设备类型" prop="deviceType" v-if="deviceTypeVisible">
        <el-select v-model="dataForm.deviceType" clearable placeholder="选择设备类型" size="medium">
          <el-option
            v-for="item in productTypeList"
            :key="item.productType"
            :label="item.productTypeName"
            :value="item.productType">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="实体类型" prop="deviceType" v-if="entityVisible">
        <el-input v-model="dataForm.deviceType" placeholder="实体类型"></el-input>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  data () {
    return {
      visible: false,
      deviceTypeVisible: false,
      entityVisible: false,
      dataForm: {
        id: 0,
        attrType: '',
        entityName: '',
        deviceType: ''
      },
      productTypeList: [],
      dataRule: {
        intentName: [
          { required: true, message: '意图名不能为空', trigger: 'blur' }
        ],
        entityName: [
          { required: true, message: '实体名称不能为空', trigger: 'blur' }
        ],
        entityKey: [
          { required: true, message: '实体标识不能为空', trigger: 'blur' }
        ],
        supportProductType: [
          { required: true, message: '支持列表不能为空', trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    init (row) {
      this.getDataList()
      if (row !== undefined) {
        this.dataForm.id = row.id || 0
      }
      this.visible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].resetFields()
        if (this.dataForm.id) {
          this.dataForm.entityName = row.entityName
          this.dataForm.deviceType =  row.deviceType
          this.dataForm.attrType = row.attrType
        }
      })
    },
    attrSelect(val){
     switch (val) {
       case 'device':
         //设备选择列表打开
         this.deviceTypeVisible = true
         this.entityVisible = false
         break
       case 'room':
         this.deviceTypeVisible = false
         this.entityVisible = false
         break
       case 'entity':
         //实体输入框打开
         this.deviceTypeVisible = false
         this.entityVisible = true
         break

     }
    },
    getDataList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/product_type/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': null
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.productTypeList = data.data.records
        } else {
          this.productTypeList = []
        }
      })
    },
    // 表单提交
    dataFormSubmit () {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          this.$http({
            url: this.$http.adornUrl(`api/auth/entity_alias/${this.dataForm.id>0 ? 'edit' : 'add'}`),
            method: 'post',
            data: this.$http.adornData({
              'id': this.dataForm.id || undefined,
              'entityName': this.dataForm.entityName,
              'deviceType': this.dataForm.deviceType,
              'attrType': this.dataForm.attrType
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
