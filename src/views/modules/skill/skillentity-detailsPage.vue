<template>
  <div class="skillentity-detailsPage">
    <div class="top-back">
      <el-button @click="go" type="text" class="top-btn"><h3><i class="el-icon-back"></i></h3></el-button>
      <span class="top-text"><h3>{{dataForm.entityName+'词条列表'}}</h3></span>
    </div>
    <div class="thing-form">
      <el-button type="primary" @click="addList()" :disabled="addBtnFlag">添加</el-button>
      <el-button type="primary" round @click="confirmList()" class="btn-save">保存</el-button>
    </div>
    <el-table border :data="wordsList" :key="bomCheckKey" :stripe="false">
      <el-table-column label="词条代码">
        <template slot-scope="row">
          <el-input
            type="text"
            :disabled="row.row.flag"
            placeholder="词条代码"
            v-model="row.row.entryKey"
            @blur="changeInput('keyError', 'entryKey', row)"/>
          <transition name="el-zoom-in-top">
            <p style="color: red;" v-show="!row.row.entryKey"><small>请输入词条代码</small></p>
          </transition>
        </template>
      </el-table-column>
      <el-table-column label="词条名称">
        <template slot-scope="row">
          <el-input
            type="text"
            :disabled="row.row.flag"
            placeholder="词条名称"
            v-model="row.row.entryName"
            @blur="changeInput('keyError', 'entryName', row)"/>
          <transition name="el-zoom-in-top">
            <p style="color: red;" v-show="!row.row.entryName"><small>请输入词条名称</small></p>
          </transition>
        </template>
      </el-table-column>
      <el-table-column label="按键代码">
        <template slot-scope="row">
          <el-input
            type="text"
            :disabled="row.row.flag"
            placeholder="按键代码"
            v-model="row.row.keyCode"
            @blur="changeInput('keyError', 'keyCode', row)"/>
          <transition name="el-zoom-in-top">
            <p style="color: red;" v-show="!row.row.keyCode"><small>请输入按键代码</small></p>
          </transition>
        </template>
      </el-table-column>
      <el-table-column label="固定属性">
        <template slot-scope="row">
          <el-input
            type="textarea"
            :row="6"
            :disabled="row.row.flag"
            placeholder="固定属性"
            v-model="row.row.thingModelProperty"
            @blur="changeInput('keyError', 'thingModelProperty', row)"/>
          <transition name="el-zoom-in-top">
            <p style="color: red;" v-show="!row.row.thingModelProperty"><small>请输入固定属性</small></p>
          </transition>
        </template>
      </el-table-column>
      <el-table-column label="#" align="center" width="70px">
        <template slot-scope="{ row, $index }">
          <el-button type="text" icon="el-icon-edit" @click="editDetails(row, $index)"/>
          <el-button type="text" icon="el-icon-delete" @click="delDetails(row, $index)"/>
        </template>
      </el-table-column>
    </el-table>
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
      wordsList: [],
      bomCheckKey: 0,
      addBtnFlag: false,
      pageIndex: 1,
      pageSize: 10,
      totalPage: 0,
      index: 0
    }
  },
  mounted () {
    this.dataForm = this.$route.query.row
    this.getwordsList()
  },
  methods: {
    getwordsList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/skill_entity_entry/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': this.pageIndex,
          'size': this.pageSize,
          'search': this.dataForm.key,
          'productId': this.dataForm.productId,
          'intentName': this.dataForm.intentName,
          'entityKey': this.dataForm.entityKey
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.wordsList = data.data.records
          this.wordsList.forEach(item => {
            item.flag = true
            item.thingModelProperty = JSON.stringify(item.thingModelProperty, null, 4)
          })
          this.totalPage = data.data.total
        } else {
          this.wordsList = []
          this.totalPage = 0
        }
        this.dataListLoading = false
      })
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
          this.wordsList[this.index].versionUrl = data.data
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
      this.wordsList.push({
        'id': 0,
        'productId': this.dataForm.productId || undefined,
        'intentName': this.dataForm.intentName,
        'entityKey': this.dataForm.entityKey,
        'entryKey': '',
        'entryName': '',
        'keyCode': '',
        'thingModelProperty': '',
      })
      this.index = this.wordsList.length - 1
    },
    confirmList () {
      this.$http({
        url: this.$http.adornUrl(`api/auth/skill_entity_entry/${!this.wordsList[this.index].id > 0 ? 'add' : 'edit'}`),
        method: 'post',
        data: this.$http.adornData({
          'id': this.wordsList[this.index].id || undefined,
          'productId': this.dataForm.productId || undefined,
          'intentName': this.wordsList[this.index].intentName,
          'entityKey': this.wordsList[this.index].entityKey,
          'entryKey': this.wordsList[this.index].entryKey,
          'entryName': this.wordsList[this.index].entryName,
          'keyCode': this.wordsList[this.index].keyCode,
          'thingModelProperty': this.wordsList[this.index].thingModelProperty,
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.$message({
            message: '操作成功',
            type: 'success',
            duration: 1000,
            onClose: () => {
              this.getwordsList()
              this.addBtnFlag = false
            }
          })
        } else {
          this.$message.error(data.msg)
        }
      })
    },
    editDetails (row, index) {
      this.wordsList[index].flag = false
      this.$nextTick(() => {
        this.bomCheckKey++
        this.addBtnFlag = true
        this.index = index
      })
    },
    delDetails (row, index) {
      this.$confirm(`确定对[id=${row.id}]进行操作?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if(row.id){
          this.$http({
            url: this.$http.adornUrl('api/auth/skill_entity_entry/delete'),
            method: 'post',
            data: this.$http.adornData({
              'id': row.id
            })
          }).then(({data}) => {
            if (data && data.code === 0) {
              this.$message({
                message: '操作成功',
                type: 'success',
                duration: 1000,
                onClose: () => {
                  this.getwordsList()
                }
              })
            } else {
              this.$message.error(data.msg)
            }
          })
        }else {
          this.wordsList.splice(this.wordsList.length-1,1)
          this.index = this.wordsList.length-1
          this.addBtnFlag = false
        }
      })
    },
    // 返回上一页
    go () {
      this.$router.go(-1)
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
