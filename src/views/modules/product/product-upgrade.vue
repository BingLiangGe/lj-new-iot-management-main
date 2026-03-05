<template>
  <div class="product-upgrade">
    <div class="top-back">
      <el-button @click="go" type="text" class="top-btn"><h3><i class="el-icon-back"></i></h3></el-button>
      <span class="top-text"><h3>{{ dataForm.productName + '升级' }}</h3></span>
    </div>
    <div class="thing-form">
      <el-button type="primary" @click="addList()" :disabled="addBtnFlag">添加</el-button>
      <el-button type="primary" round @click="confirmList()" class="btn-save">保存</el-button>
    </div>
    <el-table border :data="upgradeList" :key="bomCheckKey" :stripe="false">
      <el-table-column label="版本文件" width="178px">
        <template slot-scope="row">
          <el-upload
            action="#"
            :disabled="row.row.flag"
            class="avatar-uploader"
            :onChange="uploadImg"
            :show-file-list="false"
            :auto-upload="false">
            <el-input v-if="row.row.versionUrl!==undefined" v-model="row.row.versionUrl" class="avatar"
                      :disabled="row.row.flag" placeholder="文件上传"></el-input>
          </el-upload>
        </template>
      </el-table-column>
      <el-table-column label="旧版本号">
        <template slot-scope="row">
          <el-input
            type="text"
            :disabled="true"
            placeholder="旧版本号"
            v-model="row.row.oldVersion"
          />
        </template>
      </el-table-column>
      <el-table-column label="新版本号">
        <template slot-scope="row">
          <el-input
            type="text"
            :disabled="row.row.flag"
            placeholder="新版本号"
            v-model="row.row.newVersion"
            @blur="changeInput('keyError', 'newVersion', row)"/>
          <transition name="el-zoom-in-top">
            <p style="color: red;" v-show="!row.row.newVersion"><small>请输入新版本号</small></p>
          </transition>
        </template>
      </el-table-column>
      <el-table-column label="硬件版本号">
        <template slot-scope="row">
          <el-input
            :disabled="row.row.flag"
            placeholder="硬件版本号"
            v-model="row.row.hardWareVersion"
          />
        </template>
      </el-table-column>
      <el-table-column label="升级包名称">
        <template slot-scope="row">
          <el-input
            :disabled="row.row.flag"
            placeholder="升级包名称"
            v-model="row.row.updePackageName"
          />
        </template>
      </el-table-column>
      <el-table-column label="升级包描述">
        <template slot-scope="row">
          <el-input
            :disabled="row.row.flag"
            type="text"
            placeholder="升级包描述"
            v-model="row.row.updePackageDetails"
          />
        </template>
      </el-table-column>
      <el-table-column label="#" align="center" width="70px">
        <template slot-scope="{ row, $index }">
          <el-button type="text" icon="el-icon-edit" @click="editProductUpgrade(row, $index)"/>
          <el-button type="text" icon="el-icon-setting" @click="upgrade(row, $index)"/>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      title="设备列表"
      :close-on-click-modal="false"
      :visible.sync="visible">
      <el-form :inline="true">
        <el-form-item>
          <span class="form-span">设备id:</span>
          <el-tag
            :key="index"
            v-for="(tag,index) in keyIds"
            closable
            :disable-transitions="false"
            @close="handleClose(tag,index)">
            {{ tag }}
          </el-tag>
          <el-input
            class="input-new-tag"
            v-show="inputVisible"
            v-model="inputValue"
            ref="saveTagInput"
            size="small"
            @keyup.enter.native="handleInputConfirm"
            @blur="handleInputConfirm"
          >
          </el-input>
          <el-button v-show="!inputVisible" class="button-new-tag" size="small" @click="showInput">+ 添加</el-button>
        </el-form-item>
        <el-form-item style="text-align: right">
          <el-button type="primary" @click="getDataList()">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table
        :data="dataList"
        border
        @selection-change="selectionChangeHandle"
        style="width: 100%;">
        <el-table-column
          type="selection"
          width="55">
        </el-table-column>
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
        =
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
      <el-row>
        <el-button @click="update(true)" type="info">全部升级(未绑定设备)</el-button>
        <el-button @click="update(false)" type="success">选中升级(已绑定设备)</el-button>
      </el-row>
    </el-dialog>
  </div>
</template>

<script>
import axios from 'axios'
import Vue from 'vue'

export default {
  name: 'product-upgrade',
  data () {
    return {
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
      upgradeList: [],
      bomCheckKey: 0,
      addBtnFlag: false,
      index: 0,
      visible: false,
      keyIds: [],
      dataList: [],
      pageIndex: 1,
      pageSize: 10,
      totalPage: 0,
      upgrdeFrom: {},
      inputVisible: false,
      inputValue: '',
      dataListSelections: []
    }
  },
  mounted () {
    this.dataForm = this.$route.query.row
    this.getUpgradeList()
  },
  methods: {
    getUpgradeList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/product_upgrade/newPage'),
        method: 'get',
        params: this.$http.adornParams({
          'current': this.pageIndex,
          'size': this.pageSize,
          'search': this.dataForm.key,
          'productId': this.dataForm.productId,
          'productType': this.dataForm.productType,
          'signalType': this.dataForm.signalType
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.upgradeList = data.data.records
          this.upgradeList.forEach(item => {
            item.flag = true
          })
          this.totalPage = data.data.total
        } else {
          this.upgradeList = []
          this.totalPage = 0
        }
        this.dataListLoading = false
      })
    },
    // 获取数据列表
    getDataList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/device/newPage'),
        method: 'get',
        params: this.$http.adornParams({
          'current': this.pageIndex,
          'size': this.pageSize,
          'productId': this.dataForm.productId,
          'deviceId': this.keyIds.join(',') === '' ? undefined : this.keyIds.join(',')
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.dataList = data.data.records
          this.totalPage = data.data.total
        } else {
          this.dataList = []
          this.totalPage = 0
        }
      })
    },
    handleClose (val, index) {
      this.keyIds.splice(index, 1)
    },
    handleInputConfirm () {
      let inputValue = this.inputValue
      if (!this.keyIds) {
        this.keyIds = []
      }
      if (!this.checkData1(inputValue)) {
        if (inputValue) {
          this.keyIds.push(inputValue)
        }
        this.inputValue = ''
      }
      this.inputVisible = false
    },
    showInput () {
      this.inputVisible = true
      this.$nextTick(_ => {
        this.$refs.saveTagInput.$refs.input.focus()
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
    upgrade (row, index) {
      this.upgrdeFrom = row
      this.visible = true
      this.getDataList()
    },
    changeInput (type, attr, row) {
      row[type] = !row[attr]
    },
    uploadImg (e, fileList) {
      const file = e.raw // <- 这里是直接上传的
      // 大小
      const params = new FormData()
      params.append('file', file)
      axios.post(this.$http.adornUrl('api/auth/file/upload'), params, {
        headers: {
          'Content-Type': 'multipart/form-data;',
          'Authorization': Vue.cookie.get('token')
        }
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.pictureDisable = true
          this.upgradeList[this.index].versionUrl = data.data
          this.$message({
            message: '操作成功',
            type: 'success',
            duration: 1500
          })
        } else {
          this.$message.error(data.msg)
        }
      })
    },
    addList () {
      this.addBtnFlag = true
      let newVersion = '0.01'
      if (this.upgradeList.length > 0) {
        newVersion = this.upgradeList[this.upgradeList.length - 1].newVersion
      }
      this.upgradeList.push({
        'id': 0,
        'productId': this.dataForm.productId,
        'versionUrl': '',
        'oldVersion': newVersion,
        'newVersion': '',
        'valid': false,
        'flag': false,
        'updePackageName': '',
        'updePackageDetails': ''
      })
      this.index = this.upgradeList.length - 1
    },
    confirmList () {
      this.$http({
        url: this.$http.adornUrl(`api/auth/product_upgrade/${!this.upgradeList[this.index].id > 0 ? 'add' : 'edit'}`),
        method: 'post',
        data: this.$http.adornData({
          'id': this.upgradeList[this.index].id || undefined,
          'productId': this.dataForm.productId || undefined,
          'versionUrl': this.upgradeList[this.index].versionUrl,
          'oldVersion': this.upgradeList[this.index].oldVersion,
          'newVersion': this.upgradeList[this.index].newVersion,
          'updePackageName': this.upgradeList[this.index].updePackageName,
          'updePackageDetails': this.upgradeList[this.index].updePackageDetails,
          'hardWareVersion': this.upgradeList[this.index].hardWareVersion,
          'valid': false
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.$message({
            message: '操作成功',
            type: 'success',
            duration: 1000,
            onClose: () => {
              this.getUpgradeList()
              this.addBtnFlag = false
            }
          })
        } else {
          this.$message.error(data.msg)
        }
      })
    },
    editProductUpgrade (row, index) {
      this.upgradeList[index].flag = false
      this.$nextTick(() => {
        this.bomCheckKey++
        this.addBtnFlag = true
        this.index = index
      })
    },
    update (flag) {
      this.uploadLoading = true
      let deviceIds = []
      this.dataListSelections.forEach(it => {
        deviceIds.push(it.id)
      })
      this.$http({
        url: this.$http.adornUrl(`api/auth/ota/updata`),
        method: 'post',
        data: this.$http.adornData({
          productId: this.upgrdeFrom.productId,
          deviceId: deviceIds,
          filePath: this.upgrdeFrom.versionUrl,
          select: flag,
          softWareVersion: this.upgrdeFrom.newVersion,
          hardWareVersion: this.upgrdeFrom.hardWareVersion
        })
      }).then(data => {
        this.uploadLoading = false
        if (data && data.data.code === 0) {
          this.$http({
            url: this.$http.adornUrl('api/auth/ota/addMessages'),
            method: 'get',
            params: this.$http.adornParams({
              'type': 1
            })
          }).then(({res}) => {
            console.log(res)
          })
          this.$message({
            message: '操作成功',
            type: 'success',
            duration: 1000,
            onClose: () => {
              this.visible = false
              this.dataListLoading = false
            }
          })
        } else {
          this.$message.error(data.data.msg)
        }
      })
    },
    // 返回上一页
    go () {
      this.$router.go(-1)
    },
    checkData1 (str) {
      let specialKey =
        '[`~!#$^&*()=|{}\':;\'\\[\\].<>/?~！#￥……&*（）——|{}【】‘；：”“\'。，、？]‘\' '
      let flag = false
      if (str !== '') {
        for (let i = 0; i < str.length; i++) {
          if (specialKey.indexOf(str.substr(i, 1)) != -1) {
            this.$message({
              message: '该名称包含非法字符！',
              type: 'warning'
            })
            flag = true
            return true
          }
        }
      }
      return flag
    }
  }
}
</script>

<style scoped>
.thing-form {
  margin-bottom: 0.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-direction: row;
  flex-wrap: nowrap;
}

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

.avatar {
  width: 10rem;
  display: block;
}

.top-back {
  height: 2.5rem;
  display: flex;
  align-items: center;
}

.top-btn {
  color: #909399;
}

.top-text {
  margin-left: 0.3rem;
  color: #909399;
}

.el-tag + .el-tag {
  margin-left: 10px;
}

.button-new-tag {
  margin-left: 10px;
  height: 32px;
  line-height: 30px;
  padding-top: 0;
  padding-bottom: 0;
}

.input-new-tag {
  width: 90px;
  margin-left: 10px;
  vertical-align: bottom;
}
</style>
