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
          <el-button type="text" size="small" @click="details(scope.row)">产品详情</el-button>
          <el-button type="text" size="small" @click="upgrade(scope.row)">OTA升级</el-button>
          <div v-if="scope.row.signalType==='MESH'||scope.row.signalType==='MASTER'">
            <el-button type="text" size="small" @click="createAndExportThreeGroup(scope.row)">创建并导出三元组</el-button>
<!--            <el-button type="text" size="small" @click="exportThreeGroup(scope.row)">导出三元组</el-button>-->
<!--            <el-button type="text" size="small" @click="exportLinkAuth(scope.row)">导出连接鉴权</el-button>-->
          </div>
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
import AddOrUpdate from './product-add-or-update'
import detailsPage from './product-detailsPage'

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
    AddOrUpdate,
    detailsPage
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
    },
    // 创建三元组谈弹框
    createAndExportThreeGroup (row) {
      this.addOrUpdateVisible = true
      this.$nextTick(() => {
        this.$refs.addOrUpdate.init(row,1)
      })
    },
    exportThreeGroup (row) {
      const url = 'api/auth/device/export_batch?batchCode='+row.productId
      this.exportMethod(url)
    },
    exportLinkAuth(row){
      const url = 'api/auth/device/export_json?batchCode='+row.productId
      this.exportMethod(url)
    },
    //生成下载文件
    exportMethod (url) {
      this.$http({
        method: "post",
        responseType: "blob", //防止返回乱码
        url: url,
      }).then((res) => {
        console.log(res);
        if (res.status === 200) {
          // downloadFile (data, name)
          let data = res.data;
          if (!data) {
            this.$message.error("下载失败，解析数据为空！");
            return;
          }
          const datetime = Date.now();
          // 创建一个新的url，此url指向新建的Blob对象
          let url = window.URL.createObjectURL(new Blob([data]));
          // 创建a标签，并隐藏改a标签
          let link = document.createElement("a");
          link.style.display = "none";
          // a标签的href属性指定下载链接
          link.href = url;
          //setAttribute() 方法添加指定的属性，并为其赋指定的值。
          let fileName
          if(data.type === 'text/plain'){
            fileName = datetime + ".json";
          }else {
            fileName = datetime + ".xlsx";
          }

          link.setAttribute("download", fileName);
          document.body.appendChild(link);
          link.click();
          this.$message.info("导出成功");
        } else {
          this.$message.error("导出失败，请尝试重新导出");
        }
      })
    }

  }
}
</script>
