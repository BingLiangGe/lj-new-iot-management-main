<template>
  <el-dialog
    title="家庭列表"
    :close-on-click-modal="false"
    :visible.sync="visible">
    <el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
      <el-form-item>
        <el-input v-model="dataForm.userName" placeholder="家庭名" clearable></el-input>
      </el-form-item>
      <el-form-item>
        <el-button @click="getDataList()" type="primary">查询</el-button>
      </el-form-item>
    </el-form>
    <el-table
      :data="homeList"
      border
      v-loading="dataListLoading"
      style="width: 100%;">
      <el-table-column
        prop="id"
        header-align="center"
        align="center"
        width="80"
        label="ID"
        v-if="false">
      </el-table-column>
      <el-table-column
        prop="homeName"
        header-align="center"
        align="center"
        label="家庭名">
      </el-table-column>
      <el-table-column
        prop="mobile"
        header-align="center"
        align="center"
        label="手机号">
      </el-table-column>
      <el-table-column
        prop="userId"
        header-align="center"
        align="center"
        width="180"
        label="用户id"
        v-if="false">
      </el-table-column>
      <el-table-column
        fixed="right"
        header-align="center"
        align="center"
        width="150"
        label="操作">
        <template slot-scope="scope">
          <el-button type="text" size="small" @click="details(scope.row)">家庭详情</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      @size-change="sizeChangeHandle"
      @current-change="currentChangeHandle"
      :current-page="pageIndex"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pageSize"
      :total="totalPage"
      layout="total, sizes, prev, pager, next, jumper">
    </el-pagination>
  </el-dialog>
</template>

<script>
import {isEmail, isMobile} from '@/utils/validate'

export default {
  data () {
    return {
      visible: false,
      homeList: [],
      dataForm: {
        id: 0,
        userName: ''
      },
      pageIndex: 1,
      pageSize: 10,
      totalPage: 0,
      dataListLoading: false,
      dataRule: {
      }
    }
  },
  methods: {
    init (id) {
      this.visible = true
      this.dataForm.id = id || 0
      this.getDataList()
    },
    getDataList(){
      this.dataListLoading = true
      this.$http({
        url: this.$http.adornUrl('api/auth/home/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': this.pageIndex,
          'size': this.pageSize,
          'search': this.dataForm.userName,
          'userId': this.dataForm.id
        })
      }).then(({data}) => {
        if(data.code === 0){
          this.homeList = data.data.records
          this.totalPage = data.data.total
        } else {
          this.homeList = []
          this.totalPage = 0
        }
        this.dataListLoading = false
      })
    },
    // 每页数
    sizeChangeHandle (val) {
      this.pageSize = val
      this.pageIndex = 1
      this.getDataList()
    },
    // 当前页
    currentChangeHandle (val) {
      this.pageIndex = val
      this.getDataList()
    },
    details (row) {
      this.$router.push({path: '/user-details', query: {row: row}})
    }
  }
}
</script>
