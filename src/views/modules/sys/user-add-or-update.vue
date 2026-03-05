<template>
  <el-dialog
    :title="dataForm.userId ===0 ? '新增' : '修改'"
    :close-on-click-modal="false"
    :visible.sync="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
             label-width="80px">
      <el-form-item label="用户名称" prop="username">
        <el-input v-model="dataForm.username" placeholder="角色名称"></el-input>
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input v-model="dataForm.password" placeholder="密码" type="password"></el-input>
      </el-form-item>
      <el-form-item label="电话">
        <el-input v-model="dataForm.mobile" placeholder="电话"></el-input>
      </el-form-item>
      <el-form-item label="角色">
        <el-select v-model="dataForm.roleIdList" placeholder="选择角色" clearable multiple>
          <el-option
            v-for="item in roleList"
            :key="item.roleId"
            :label="item.roleName"
            :value="item.roleId">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="email" prop="mobile">
        <el-input v-model="dataForm.email" placeholder="email"></el-input>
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

export default {
  data () {
    return {
      visible: false,
      roleList: [],
      dataForm: {
        userId: 0,
        username:'',
        password: '',
        roleIdList: [],
        mobile: '',
        email: ''
      },
      dataRule: {
        username: [
          {required: true, message: '角色名称不能为空', trigger: 'blur'}
        ],
        password: [
          {required: true, message: '密码不能为空', trigger: 'blur'}
        ]
      },
      tempKey: -666666 // 临时key, 用于解决tree半选中状态项不能传给后台接口问题. # 待优化
    }
  },
  methods: {
    init (row) {
      if (row) {
        this.dataForm = {
          userId: 0,
          username:'',
          password: '',
          roleIdList: [],
          mobile: '',
          email: ''
        }
        this.dataForm.userId = row.userId || 0
        if (this.dataForm.userId) {
          this.dataForm.username = row.username
          this.dataForm.password = ''
          this.dataForm.status = row.status
          this.dataForm.email = row.email
          this.dataForm.mobile = row.username
          this.dataForm.roleIdList = row.roleId || []

        }
      }
      console.log(this.dataForm)
      this.visible = true
      this.getRoleList()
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
            url: this.$http.adornUrl(`api/auth/sys/user/${!this.dataForm.userId ? 'save' : 'update'}`),
            method: 'post',
            data: this.$http.adornData({
              'userId': this.dataForm.userId,
              'username': this.dataForm.username || undefined,
              'password': this.dataForm.password,
              'email': this.dataForm.email,
              'mobile': this.dataForm.mobile,
              'roleIdList': this.dataForm.roleIdList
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
    }
  }
}
</script>
