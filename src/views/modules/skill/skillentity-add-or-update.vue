<template>
  <el-dialog
    :title="!dataForm.id ? '新增' : '修改'"
    :close-on-click-modal="false"
    :visible.sync="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="80px">
    <el-form-item label="意图名" prop="intentName">
      <el-input v-model="dataForm.intentName" placeholder="意图名"></el-input>
    </el-form-item>
    <el-form-item label="实体名称" prop="entityName">
      <el-input v-model="dataForm.entityName" placeholder="实体名称"></el-input>
    </el-form-item>
    <el-form-item label="实体标识" prop="entityKey">
      <el-input v-model="dataForm.entityKey" placeholder="实体标识"></el-input>
    </el-form-item>
    <el-form-item label="支持列表" prop="supportProductType">
      <el-select v-model="dataForm.supportProductType" multiple clearable placeholder="支持设备列表" size="medium">
        <el-option
          v-for="item in productTypeList"
          :key="item.productType"
          :label="item.productTypeName"
          :value="item.productType">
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
  export default {
    data () {
      return {
        visible: false,
        dataForm: {
          id: 0,
          intentName: '',
          entityName: '',
          entityKey: '',
          supportProductType: [],
          createTime: '',
          updateTime: ''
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
            this.dataForm.intentName = row.intentName
            this.dataForm.entityName = row.entityName
            this.dataForm.entityKey = row.entityKey
            if(row.supportProductType){
              this.dataForm.supportProductType =  row.supportProductType.split(',')
            }
          }
        })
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
              url: this.$http.adornUrl(`api/auth/skill_entity/${this.dataForm.id>0 ? 'edit' : 'add'}`),
              method: 'post',
              data: this.$http.adornData({
                'id': this.dataForm.id || undefined,
                'intentName': this.dataForm.intentName,
                'entityName': this.dataForm.entityName,
                'entityKey': this.dataForm.entityKey,
                'supportProductType': this.dataForm.supportProductType.join(',')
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
