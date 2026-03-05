<!-- page-detail -->
<!-- 2021-07-07 10:12 -->
<template>
  <div class="product-detail">
    <div class="top-back">
      <el-button @click="go" type="text" class="top-btn"><h3><i class="el-icon-back"></i></h3></el-button>
      <span class="top-text"><h3>{{dataForm.homeName+'详情'}}</h3></span>
    </div>
    <el-tabs v-model="tabsActive" @tab-click="changeTab">
      <!-- 功能定义 -->
      <el-tab-pane label="房间列表" name="mode">
        <el-table border :data="roomList" :key="bomCheckKey" :stripe="false">
          <el-table-column label="房间名称" prop="roomName" header-align="center"   align="center"></el-table-column>
          <el-table-column label="创建时间" prop="createTime" header-align="center"   align="center"></el-table-column>
          <el-table-column label="#" align="center" width="70px">
            <template slot-scope="{ row, $index }">
              <el-button type="text" @click="deviceDetails(row, $index)">设备列表</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <!-- 设备按键 -->
      <el-tab-pane label="成员列表" name="key">
        <el-table border :data="HomeUserList" :key="bomCheckKey">
          <el-table-column label="成员手机号码" prop="memberMobile" header-align="center"   align="center"></el-table-column>
          <el-table-column label="默认家"  header-align="center"   align="center">
            <template slot-scope="scope">
              <el-tag :type="scope.row.isDefaultHome?'success':'danger'">{{scope.row.isDefaultHome?'是':'否'}}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="主账号" header-align="center"   align="center">
            <template slot-scope="scope">
              <el-tag :type="scope.row.isMain?'success':'danger'">{{scope.row.isMain?'是':'否'}}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="通讯录" name="children">
        <el-table border :data="sosList" :key="bomCheckKey" :stripe="false">
          <el-table-column label="联系人" prop="username" header-align="center"   align="center"></el-table-column>
          <el-table-column label="电话号码" prop="phoneNumber" header-align="center"   align="center"></el-table-column>
          <el-table-column label="联系人类型" prop="contactType" header-align="center"   align="center"></el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="设备列表" name="device">
        <el-form :inline="true" :model="deviceForm" @keyup.enter.native="getDeviceList()">
          <el-form-item>
            <el-input v-model="deviceForm.key" placeholder="设备名" clearable></el-input>
          </el-form-item>
          <el-form-item>
            <el-input v-model="deviceForm.masterDeviceId" placeholder="主控id" clearable></el-input>
          </el-form-item>
          <el-form-item>
            <el-select v-model="deviceForm.signalType" placeholder="选择信号类型" clearable >
              <el-option key="0" label="红外" value="IR"></el-option>
              <el-option key="1" label="射频" value="RF"></el-option>
              <el-option key="2" label="蓝牙" value="Mesh"></el-option>
              <el-option key="3" label="主控" value="Master"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-select v-model="deviceForm.roomId" placeholder="选择房间" clearable >
              <el-option :key="item.id" :label="item.roomName" :value="item.id" v-for="(item,index) in roomList"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button @click="getDeviceList" type="primary">查询</el-button>
          </el-form-item>
        </el-form>
        <el-table
          :data="deviceList"
          border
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
            prop="deviceName"
            header-align="center"
            align="center"
            label="自定义名称">
          </el-table-column>
          <el-table-column
            prop="customName"
            header-align="center"
            align="center"
            label="自定义辅助名称">
          </el-table-column>
          <el-table-column
            prop="productType"
            header-align="center"
            align="center"
            width="180"
            label="产品类型"
          >
          </el-table-column>
          <el-table-column
            prop="signalType"
            header-align="center"
            align="center"
            width="180"
            label="信号类型"
          >
          </el-table-column>
          <el-table-column
            header-align="center"
            align="center"
            label="设备图片">
            <template slot-scope="scope">
              <img :src="scope.row.imagesUrl" style="width:5rem;height: 5rem">
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>


    <!--  </el-dialog>-->
  </div>

</template>

<script>
export default {
  name: 'user-details',
  data () {
    return {
      visible: false,
      dataForm: {
        productId: 0,
        productCode: '',
        productName: '',
        signalType: '',
        relationDeviceTypeId: '',
        productType: '',
        productSecret: '',
        thingModel: '',
        imagesUrl: '',
        createTime: '',
        updateTime: ''
      },
      tabsActive: 'mode',
      roomList: [],
      HomeUserList: [],
      sosList: [],
      bomCheckKey: 0,
      index: 0,
      deviceList: [],
      deviceForm: {
        roomId:0
      }
    }
  },
  mounted () {
    this.dataForm = this.$route.query.row

    this.getRoomList()
    this.getHomeUserList()
    this.getsosList()
  },
  methods: {
    getRoomList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/home_room/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': undefined,
          'homeId': this.dataForm.id,
          'userId': this.dataForm.userId
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.roomList = data.data.records
        } else {
          this.roomList = []
        }
      })
    },
    getHomeUserList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/home_user/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': undefined,
          'homeId': this.dataForm.id,
          'userId': this.dataForm.userId
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.HomeUserList = data.data.records
        } else {
          this.HomeUserList = []
        }
      })
    },
    getsosList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/home/sos_page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': undefined,
          'homeId': this.dataForm.id,
          'userId': this.dataForm.userId
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.sosList = data.data.records
        } else {
          this.sosList = []
        }
      })
    },
    getDeviceList (val) {
      this.deviceForm.userId = this.dataForm.userId
      this.deviceForm.homeId = this.dataForm.id
      this.$http({
        url: this.$http.adornUrl('api/auth/user_device/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': this.deviceForm.key,
          'userId': this.deviceForm.productId,
          'homeId': this.deviceForm.homeId,
          'roomId': this.deviceForm.roomId,
          'masterDeviceId': this.deviceForm.masterDeviceId,
          'signalType': this.deviceForm.signalType
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.deviceList = data.data.records
        } else {
          this.deviceList = []
        }
      })
    },
    // 修改tab下标
    changeTab (tab) {
      this.tabsActive = tab.name
      if(tab.name==='device'){
        this.getDeviceList()
      }
    },
    // 返回上一页
    go () {
      this.$router.go(-1)
    },
    deviceDetails(val, index){
      this.deviceVisible = true
      this.deviceForm.roomId = val.id
      this.changeTab({
        name:'device'
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.thing-form {
  margin-bottom: 0.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-direction: row;
  flex-wrap: nowrap;
}
.top-back{
  height: 2.5rem;
  display: flex;
  align-items:center;
}

.top-btn{
  color: #909399;
}

.top-text{
  margin-left: 0.3rem;
  color: #909399;
}
</style>
