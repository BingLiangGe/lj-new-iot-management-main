<template>
  <div class="mod-config">
    <el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
      <el-form-item>
        <el-input v-model="dataForm.key" placeholder="参数名" clearable></el-input>
      </el-form-item>
      <el-form-item>
        <el-button @click="getDataList()">查询</el-button>
      </el-form-item>
    </el-form>
    <el-table
      :data="dataList"
      border
      v-loading="dataListLoading"
      @selection-change="selectionChangeHandle"
      style="width: 100%;">
      <el-table-column
        type="index"
        header-align="center"
        align="center"
        width="50">
      </el-table-column>
      <el-table-column
        prop="id"
        header-align="center"
        align="center"
        label="设备ID"
        >
      </el-table-column>
      <el-table-column
        prop="productName"
        header-align="center"
        align="center"
        label="设备名称">
      </el-table-column>
      <el-table-column
        prop="createTime"
        header-align="center"
        align="center"
        label="创建时间">
      </el-table-column>
      <el-table-column
        prop="version"
        header-align="center"
        align="center"
        label="设备版本号">
      </el-table-column>
<!--      <el-table-column-->
<!--        fixed="right"-->
<!--        header-align="center"-->
<!--        align="center"-->
<!--        width="250"-->
<!--        label="操作">-->
<!--        <template slot-scope="scope">-->
<!--          <el-button type="text" size="small" @click="createAndExportThreeGroup(scope.row)">创建并导出三元组</el-button>-->
<!--          <el-button type="text" size="small" @click="exportThreeGroup(scope.row)">导出三元组</el-button>-->
<!--          <el-button type="text" size="small" @click="exportLinkAuth(scope.row)">导出连接鉴权</el-button>-->
<!--        </template>-->
<!--      </el-table-column>-->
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
import AddOrUpdate from './device-add-or-update'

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
        url: this.$http.adornUrl('api/auth/device/page'),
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
    // 创建三元组谈弹框
    createAndExportThreeGroup (row) {
      this.addOrUpdateVisible = true
      this.$nextTick(() => {
        this.$refs.addOrUpdate.init(row)
      })
    },
    exportThreeGroup (row) {
      const url = 'api/auth/device/export_batch?batchCode='+row.batchCode
      this.exportMethod(url)
    },
    exportLinkAuth(row){
      const url = 'api/auth/device/export_json?batchCode='+row.batchCode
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
