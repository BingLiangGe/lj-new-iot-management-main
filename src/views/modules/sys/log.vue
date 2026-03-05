<template>
  <div class="mod-log">
    <el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
      <el-form-item label="设备id:">
        <el-input v-model="dataForm.key" placeholder="设备名" clearable></el-input>
      </el-form-item>
      <el-form-item label="topic名:">
        <el-input v-model="dataForm.remark" placeholder="topic名" clearable></el-input>
      </el-form-item>
      <el-form-item label="状态:">
        <el-select v-model="dataForm.status" placeholder="选择状态" clearable>
          <el-option
            label="正常"
            value=1>
          </el-option>
          <el-option
            label="失败"
            value=0>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="来源:">
        <el-select v-model="dataForm.action" placeholder="选择来源" clearable>
          <el-option
            label="设备端"
            value=1>
          </el-option>
          <el-option
            label="服务端"
            value=0>
          </el-option>
        </el-select>
      </el-form-item>
      <br>
      <el-form-item label="时间选择:">
        <el-date-picker
        v-model="dataForm.startTime"
        type="datetime"
        placeholder="选择开始时间">
        </el-date-picker>
        -
        <el-date-picker
          v-model="dataForm.endTime"
          type="datetime"
          placeholder="选择结束时间">
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="getDataList()">查询</el-button>
      </el-form-item>
    </el-form>
    <el-table
      :data="dataList"
      border
      v-loading="dataListLoading"
      style="width: 100%">
      <el-table-column
        prop="deviceId"
        header-align="center"
        align="center"
        label="设备id">
      </el-table-column>
      <el-table-column
        prop="customName"
        header-align="center"
        align="center"
        label="设备名称">
      </el-table-column>
      <el-table-column
        prop="params"
        header-align="center"
        align="center"
        width="150"
        :show-overflow-tooltip="true"
        label="请求参数">
      </el-table-column>
      <el-table-column
        prop="remark"
        header-align="center"
        align="center"
        label="备注">
      </el-table-column>
      <el-table-column
        prop="status"
        header-align="center"
        align="center"
        width="150"
        label="状态">
        <template slot-scope="scope">
          <el-tag
            :type="ifStatus(scope.row.status)"
            disable-transitions>{{ifStatusText(scope.row.status)}}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        prop="action"
        header-align="center"
        align="center"
        width="150"
        label="来源">
        <template slot-scope="scope">
          <el-tag
            type="info"
            disable-transitions>{{ifStatusTextAction(scope.row.action)}}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        prop="updateTime"
        header-align="center"
        align="center"
        width="180"
        label="更新时间">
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
  </div>
</template>

<script>
  export default {
    data () {
      return {
        dataForm: {
          key: undefined,
          deviceId:undefined,
          remark:undefined,
          status:undefined,
          startTime:undefined,
          endTime:undefined
        },
        dataList: [],
        pageIndex: 1,
        pageSize: 10,
        totalPage: 0,
        dataListLoading: false,
        selectionDataList: []
      }
    },
    created () {
      this.getDataList()
    },
    methods: {
      // 获取数据列表
      getDataList () {
        this.dataListLoading = true
        this.$http({
          url: this.$http.adornUrl('api/auth/operation/log/page'),
          method: 'get',
          params: this.$http.adornParams({
            'current': this.pageIndex,
            'size': this.pageSize,
            'search': this.dataForm.key,
            'status':this.dataForm.status,
            'remark':this.dataForm.remark,
            'action': this.dataForm.action,
            'startTime':this.dataForm.startTime,
            'endTime':this.dataForm.endTime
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
      ifStatus(val){
        switch (val){
          case 0:
            return 'danger'
          case 1:
            return 'success'
        }
      },
      ifStatusText(val){
        switch (val) {
          case 0:
            return '失败'
          case 1:
            return '正常'
        }
      },
      ifStatusTextAction(val){
        switch (val) {
          case 0:
            return '服务端'
          case 1:
            return '设备端'
        }
      }
    }
  }
</script>
