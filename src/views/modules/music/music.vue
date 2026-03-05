<template>
  <div class="mod-config">
    <el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
      <el-form-item>
        <el-input v-model="dataForm.key" placeholder="参数名" clearable></el-input>
      </el-form-item>
      <el-form-item>
        <el-button @click="getDataList()">查询</el-button>
        <el-button type="primary" @click="addOrUpdateHandle()">新增</el-button>
        <el-button type="primary" @click="addOrUpdateHandle('IR')">新增红外</el-button>
        <el-button type="primary" @click="addOrUpdateHandle('RF')">新增射频</el-button>
      </el-form-item>
    </el-form>
    <el-table
      :data="dataList"
      border
      v-loading="dataListLoading"
      @selection-change="selectionChangeHandle"
      style="width: 100%;">
      <el-table-column
        type="selection"
        header-align="center"
        align="center"
        width="50">
      </el-table-column>
      <el-table-column
        type="index"
        header-align="center"
        align="center"
        width="50">
      </el-table-column>
      <el-table-column
        prop="productId"
        header-align="center"
        align="center"
        label="产品ID"
        v-if="false">
      </el-table-column>
      <el-table-column
        prop="productCode"
        header-align="center"
        align="center"
        label="产品代码">
      </el-table-column>
      <el-table-column
        prop="productName"
        header-align="center"
        align="center"
        label="产品名称">
      </el-table-column>
      <el-table-column
        header-align="center"
        align="center"
        label="信号类型">
        <template slot-scope="scope">
          <span>{{ ifTypeSpan(scope.row.signalType) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="relationDeviceTypeId"
        header-align="center"
        align="center"
        label="关联设备类型"
        v-if="false">
      </el-table-column>
      <el-table-column
        prop="productType"
        header-align="center"
        align="center"
        label="产品类型">
      </el-table-column>
      <el-table-column
        prop="productSecret"
        header-align="center"
        align="center"
        label="产品秘钥"
        v-if="false">
      </el-table-column>
      <el-table-column
        header-align="center"
        align="center"
        label="产品图片">
        <template slot-scope="scope">
          <img :src="scope.row.imagesUrl" style="width:5rem;height: 5rem">
        </template>
      </el-table-column>
      <el-table-column
        fixed="right"
        header-align="center"
        align="center"
        width="250"
        label="操作">
        <template slot-scope="scope">
          <el-button type="text" size="small" @click="addOrUpdateHandle(scope.row)">修改</el-button>
          <el-button type="text" size="small" @click="deleteHandle(scope.row.productId)">删除</el-button>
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
    <!-- 弹窗, 新增 / 修改 -->
    <add-or-update v-if="addOrUpdateVisible" ref="addOrUpdate" @refreshDataList="getDataList"></add-or-update>
<!--    <detailsPage v-if="detailsVisible" ref="detailsPage" @refreshDataList="getDataList"></detailsPage>-->
  </div>
</template>

<script>
import AddOrUpdate from './music-add-or-update'

export default {
  data () {
    return {
      dataForm: {
        key: ''
      },
      dataList: [],
      pageIndex: 1,
      pageSize: 10,
      totalPage: 0,
      dataListLoading: false,
      dataListSelections: [],
      addOrUpdateVisible: false,
      detailsVisible: false,
    }
  },
  components: {
    AddOrUpdate
  },
  activated () {
    this.getDataList()
  },
  methods: {
    // 获取数据列表
    getDataList () {
      this.dataListLoading = true
      this.$http({
        url: this.$http.adornUrl('api/auth/product/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': this.pageIndex,
          'size': this.pageSize,
          'search': this.dataForm.key
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.dataList = data.data.records
          this.totalPage = data.data.total
        } else {
          this.dataList = []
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
    // 多选
    selectionChangeHandle (val) {
      this.dataListSelections = val
    },
    // 新增 / 修改
    addOrUpdateHandle (id) {
      this.addOrUpdateVisible = true
      this.$nextTick(() => {
        this.$refs.addOrUpdate.init(id)
      })
    },
    // 详情
    details (row) {
      // this.detailsVisible = true
      // this.$nextTick(() => {
      //   this.$refs.detailsPage.init(row)
      // })
      this.$router.push({path: '/product-details', query: {row: row}})
    },
    upgrade (row) {
      this.$router.push({path: '/product-upgrade', query: {row: row}})
    },
    // 删除
    deleteHandle (id) {
      var ids = id ? [id] : this.dataListSelections.map(item => {
        return item.productId
      })
      this.$confirm(`确定对[id=${ids.join(',')}]进行[${id ? '删除' : '批量删除'}]操作?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$http({
          url: this.$http.adornUrl('api/auth/product/delete'),
          method: 'post',
          data: this.$http.adornData({
            'productId': id
          })
        }).then(({data}) => {
          if (data && data.code === 0) {
            this.$message({
              message: '操作成功',
              type: 'success',
              duration: 1500,
              onClose: () => {
                this.getDataList()
              }
            })
          } else {
            this.$message.error(data.msg)
          }
        })
      })
    },
    ifTypeSpan (val) {
      switch (val) {
        case 'IR':
          return '红外'
        case 'RF':
          return '射频'
        case 'INVENTED':
          return '虚设备'
        case 'MESH':
          return '蓝牙'
        case 'MASTER':
          return '主控'
      }
    }
  }
}
</script>
