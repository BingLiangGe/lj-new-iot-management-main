<!-- page-detail -->
<!-- 2021-07-07 10:12 -->
<template>
  <div class="product-detail">
    <div class="top-back">
      <el-button @click="go" type="text" class="top-btn"><h3><i class="el-icon-back"></i></h3></el-button>
      <span class="top-text"><h3>{{dataForm.productName+'详情'}}</h3></span>
    </div>
    <el-tabs v-model="tabsActive" @tab-click="changeTab">
      <!-- 功能定义 -->
      <el-tab-pane label="产品模板" name="mode">
        <div class="thing-form">
          <el-button type="primary" @click="addDevKeyList('mode')" :disabled="addBtnFlag">添加</el-button>
          <el-button type="primary" round @click="confirmDevKey('mode')" class="btn-save">保存</el-button>
        </div>
        <el-table border :data="productModeList" :key="bomCheckKey" :stripe="false">
          <el-table-column label="模式名称">
            <template slot-scope="row">
              <el-input
                type="text"
                placeholder="模式名称"
                :disabled="row.row.flag"
                v-model="row.row.modeName"
                @blur="changeInput('keyError', 'keyName', row)"/>
              <transition name="el-zoom-in-top">
                <p style="color: red;" v-show="!row.row.modeName"><small>请输入模式名称</small></p>
              </transition>
            </template>
          </el-table-column>
          <el-table-column label="模式代码">
            <template slot-scope="row">
              <el-input
                type="text"
                :disabled="row.row.flag"
                placeholder="模式代码"
                v-model="row.row.modeCode"
                @blur="changeInput('keyError', 'keyName', row)"/>
              <transition name="el-zoom-in-top">
                <p style="color: red;" v-show="!row.row.modeCode"><small>请输入模式代码</small></p>
              </transition>
            </template>
          </el-table-column>
          <el-table-column label="物模型">
            <template slot-scope="row">
              <el-input
                type="textarea"
                :rows="6"
                :disabled="row.row.flag"
                placeholder="物模型"
                v-model="row.row.thingModel"
                @blur="changeInput('keyError', 'keyName', row)"/>
              <transition name="el-zoom-in-top">
                <p style="color: red;" v-show="!row.row.thingModel"><small>请输入物模型</small></p>
              </transition>
            </template>
          </el-table-column>
          <el-table-column label="#" align="center" width="70px">
            <template slot-scope="{ row, $index }">
              <el-button type="text" icon="el-icon-edit" @click="editProductMode(row, $index)"/>
              <el-button type="text" icon="el-icon-delete" @click="delProductMode(row, $index)"/>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <!-- 设备按键 -->
      <el-tab-pane label="设备按键" name="key">
        <div class="thing-form">
          <el-button type="primary" @click="addDevKeyList('key')" :disabled="addBtnFlag">添加</el-button>
          <el-button type="primary" round @click="confirmDevKey('key')" class="btn-save">保存</el-button>
        </div>
        <el-table border :data="keyList" :key="bomCheckKey">
          <el-table-column label="按键名称">
            <template slot-scope="row">
              <el-input
                :disabled="row.row.flag"
                type="text"
                placeholder="按键名称"
                v-model="row.row.keyName"
                @blur="changeInput('keyError', 'keyName', row)"/>
              <transition name="el-zoom-in-top">
                <p style="color: red;" v-show="!row.row.keyName"><small>请输入按键名称</small></p>
              </transition>
            </template>
          </el-table-column>
          <el-table-column label="按键下标">
            <template slot-scope="row">
              <el-input
                :disabled="row.row.flag"
                type="text"
                placeholder="按键名称"
                v-model="row.row.keyIdx"
                @blur="changeInput('keyError', 'keyIdx', row)"/>
            </template>
          </el-table-column>
          <el-table-column label="按键代码">
            <template slot-scope="row">
              <el-input
                :disabled="row.row.flag"
                type="text"
                placeholder="按键代码"
                v-model="row.row.keyCode"
                @blur="changeInput('keyError', 'keyCode', row)"/>
            </template>
          </el-table-column>
          <el-table-column label="按键步长">
            <template slot-scope="row">
              <el-input
                :disabled="row.row.flag"
                type="text"
                placeholder="按键步长"
                v-model="row.row.step"
                @blur="changeInput('keyError', 'step', row)"/>
            </template>
          </el-table-column>
          <el-table-column  label="属性标识">
            <template slot-scope="scope">
              <el-select style="width: 100%" v-model="scope.row.identifier"  placeholder="属性标识" :disabled="scope.row.flag">
                <template v-for="(item, index) in identifierList">
                  <el-option
                    :key="index"
                    :label="`${item.identifier}`"
                    :value="item.identifier">
                  </el-option>
                </template>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="模式">
            <template slot-scope="row">
              <el-select v-model="row.row.mode" placeholder="请选择模式" :disabled="row.row.flag">
                <el-option label="=" value="="/>
                <el-option label="+" value="+"/>
                <el-option label="-" value="-"/>
                <el-option label="loop" value="loop"/>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="#" align="center" width="70px">
            <template slot-scope="{ row, $index }">
              <el-button type="text" icon="el-icon-edit" @click="editDevKeyList(row, $index)"/>
              <el-button type="text" icon="el-icon-delete" @click="delDevKeyList(row, $index)"/>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="产品虚设备" name="children">
        <div class="thing-form">
          <el-button type="primary" @click="addDevKeyList('invented')" :disabled="addBtnFlag">添加</el-button>
          <el-button type="primary" round @click="confirmDevKey('invented')" class="btn-save">保存</el-button>
        </div>
        <el-table border :data="productInventedList" :key="bomCheckKey" :stripe="false">
          <el-table-column label="产品类型">
            <template slot-scope="scope">
            <el-select style="width: 100%" v-model="scope.row.productType"  placeholder="属性标识" :disabled="scope.row.flag">
              <template v-for="(item, index) in typeList">
                <el-option
                  :key="index"
                  :label="`${item.productType}(${item.productTypeName})`"
                  :value="item.productType">
                </el-option>
              </template>
            </el-select>
            </template>
          </el-table-column>
          <el-table-column label="物模型">
            <template slot-scope="row">
              <el-input
                type="textarea"
                :rows="6"
                :disabled="row.row.flag"
                placeholder="物模型"
                v-model="row.row.thingModel"
                @blur="changeInput('keyError', 'keyName', row)"/>
              <transition name="el-zoom-in-top">
                <p style="color: red;" v-show="!row.row.thingModel"><small>请输入物模型</small></p>
              </transition>
            </template>
          </el-table-column>
          <el-table-column label="#" align="center" width="70px">
            <template slot-scope="{ row, $index }">
              <el-button type="text" icon="el-icon-edit" @click="editProductInvented(row, $index)"/>
              <el-button type="text" icon="el-icon-delete" @click="delProductInvented(row, $index)"/>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

  </div>
<!--  </el-dialog>-->
</template>

<script>
export default {
  name: 'product-detailsPage',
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
      keyList: [],
      typeList: [],
      identifierList: [],
      productModeList: [],
      productInventedList: [],
      addBtnFlag: false,
      bomCheckKey: 0,
      index: 0
    }
  },
  mounted () {
    this.dataForm = this.$route.query.row
    this.dataForm.thingModel.properties.forEach(item => {
      this.identifierList.push({
        identifier: item.identifier
      })
    })
    this.getKeyList()
    this.getProductMode()
    this.productInvented()
    this.getTypeList()
  },
  // beforeCreate(){
  //   this.$router.go(-1)
  // },
  methods: {
    // init (row) {
    //   if (row !== undefined) {
    //     this.dataForm.productId = row.productId
    //   }
    //   this.visible = true
    //   this.$nextTick(() => {
    //     // this.$refs['dataForm'].resetFields()
    //     this.dataForm.imagesUrl = undefined
    //     if (this.dataForm.productId) {
    //       this.dataForm.productCode = row.productCode
    //       this.dataForm.productName = row.productName
    //       this.dataForm.signalType = row.signalType
    //       this.dataForm.relationDeviceTypeId = row.relationDeviceTypeId
    //       this.dataForm.productType = row.productType
    //       this.dataForm.productSecret = row.productSecret
    //       this.dataForm.thingModel = JSON.stringify(row.thingModel, null, 4)
    //       this.dataForm.imagesUrl = row.imagesUrl
    //       this.getKeyList()
    //       this.getProductMode()
    //       this.productInvented()
    //       this.getTypeList()
    //     }
    //   })
    // },
    getTypeList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/product_type/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': undefined
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.typeList = data.data.records
        } else {
          this.typeList = []
        }
      })
    },
    getKeyList () {
      this.$http({
        url: this.$http.adornUrl('api/auth/product_thing_model_key/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': this.dataForm.key,
          'productId': this.dataForm.productId
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.keyList = data.data.records
          this.keyList.forEach(item => {
            item.flag = true
          })

        } else {
          this.keyList = []
        }
      })
    },
    getProductMode () {
      this.$http({
        url: this.$http.adornUrl('api/auth/product_mode/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': this.dataForm.key,
          'productId': this.dataForm.productId
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.productModeList = data.data.records
          this.productModeList.forEach(item => {
            item.flag = true
            item.thingModel = JSON.stringify(item.thingModel, null, 4)
          })
        } else {
          this.productModeList = []
        }
      })
    },
    productInvented () {
      this.$http({
        url: this.$http.adornUrl('api/auth/product_invented/page'),
        method: 'get',
        params: this.$http.adornParams({
          'current': 1,
          'size': 999,
          'search': this.dataForm.key,
          'productId': this.dataForm.productId
        })
      }).then(({data}) => {
        if (data && data.code === 0) {
          this.productInventedList = data.data.records
          this.productInventedList.forEach(item => {
            item.flag = true
            item.thingModel = JSON.stringify(item.thingModel, null, 6)
          })
        } else {
          this.productInventedList = []
        }
      })
    },
    // 修改tab下标
    changeTab (tab) {
      this.tabsActive = tab.name
    },
    // 返回上一页
    go () {
      this.$router.go(-1)
    },
    // 设备按键删除
    delDevKeyList (row, index) {
      this.$confirm(`确定对[id=${row.id}]进行删除操作?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        console.log(row.id)
        if(row.id){
          this.$http({
            url: this.$http.adornUrl('api/auth/product_thing_model_key/delete'),
            method: 'post',
            data: this.$http.adornData({
              'id': row.id
            })
          }).then(({data}) => {
            if (data && data.code === 0) {
              this.getKeyList()
              this.$message({
                message: '操作成功',
                type: 'success',
                duration: 1500
              })
            } else {
              this.$message.error(data.msg)
            }
          })
        }else {
          this.keyList.splice(this.keyList.length-1,1)
          this.index = this.keyList.length-1
          this.addBtnFlag = true
        }

      })
    },
    // 按键编辑
    editDevKeyList (row, index) {
      this.keyList[index].flag = false
      this.$nextTick(() => {
        this.bomCheckKey++
        this.addBtnFlag = true
        this.index = index
      })
    },
    // 监测设备按键输入
    changeInput (type, attr, row) {
      row[type] = !row[attr]
    },
    // 设备按键保存
    confirmDevKey (val) {
      switch (val) {
        case 'mode':
          this.$http({
            url: this.$http.adornUrl(`api/auth/product_mode/${!this.productModeList[this.index].id ? 'add' : 'edit'}`),
            method: 'post',
            data: this.$http.adornData({
              'id': this.productModeList[this.index].id || undefined,
              'productId': this.productModeList[this.index].productId || undefined,
              'modeCode': this.productModeList[this.index].modeCode,
              'modeName': this.productModeList[this.index].modeName,
              'thingModel': this.productModeList[this.index].thingModel
            })
          }).then(({data}) => {
            if (data && data.code === 0) {
              this.$message({
                message: '操作成功',
                type: 'success',
                duration: 1000,
                onClose: () => {
                  this.getProductMode()
                }
              })
            } else {
              this.$message.error(data.msg)
            }
          })
          break
        case 'key':
          this.$http({
            url: this.$http.adornUrl(`api/auth/product_thing_model_key/${!this.keyList[this.index].id ? 'add' : 'edit'}`),
            method: 'post',
            data: this.$http.adornData({
              'id': this.keyList[this.index].id || undefined,
              'productId': this.keyList[this.index].productId || undefined,
              'keyName': this.keyList[this.index].keyName,
              'keyIdx': this.keyList[this.index].keyIdx,
              'identifier': this.keyList[this.index].identifier,
              'keyCode': this.keyList[this.index].keyCode,
              'mode': this.keyList[this.index].mode,
              'step': this.keyList[this.index].step
            })
          }).then(({data}) => {
            if (data && data.code === 0) {
              this.$message({
                message: '操作成功',
                type: 'success',
                duration: 1000,
                onClose: () => {
                  this.getKeyList()
                }
              })
            } else {
              this.$message.error(data.msg)
            }
          })
          break
        case 'invented':
          let productTypeId
          this.typeList.filter(item => {
            if (this.productInventedList[this.index].productType === item.productType) {
              productTypeId = item.id
            }
          })
          this.$http({
            url: this.$http.adornUrl(`api/auth/product_invented/${!this.productInventedList[this.index].id ? 'add' : 'edit'}`),
            method: 'post',
            data: this.$http.adornData({
              'id': this.productInventedList[this.index].id || undefined,
              'productId': this.productInventedList[this.index].productId || undefined,
              'productTypeId': productTypeId,
              'thingModel': this.productInventedList[this.index].thingModel
            })
          }).then(({data}) => {
            if (data && data.code === 0) {
              this.$message({
                message: '操作成功',
                type: 'success',
                duration: 1000,
                onClose: () => {
                  this.productInvented()
                }
              })
            } else {
              this.$message.error(data.msg)
            }
          })
          break
      }

      this.addBtnFlag = false
    },
    // 设备按键添加
    addDevKeyList (val) {
      switch (val) {
        case 'key':
          this.keyList.push({
            id: '',
            productId: this.dataForm.productId,
            keyName: '',
            identifier: '',
            mode: '=',
            keyIdx: 0,
            keyCode: '',
            step: '',
            flag: false
          })
          this.index = this.keyList.length - 1
          break
        case 'mode':
          this.productModeList.push({
            productId: this.dataForm.productId,
            modeCode: undefined,
            modeName: undefined,
            thingModel: undefined,
            flag: false
          })
          this.index = this.productModeList.length - 1
          break
        case 'invented':
          this.productInventedList.push({
            productId: this.dataForm.productId,
            productTypeId: undefined,
            thingModel: undefined,
            flag: false
          })
          this.index = this.productInventedList.length - 1
          break
      }
      this.addBtnFlag = true
    },
    delProductMode (row, index) {
      this.$confirm(`确定对[id=${row.id}]进行删除操作?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if(row.id){
        this.$http({
          url: this.$http.adornUrl('api/auth/product_mode/delete'),
          method: 'post',
          data: this.$http.adornData({
            'id': row.id
          })
        }).then(({data}) => {
          if (data && data.code === 0) {
            this.getProductMode()
            this.$message({
              message: '操作成功',
              type: 'success',
              duration: 1500
            })
          } else {
            this.$message.error(data.msg)
          }
        })
      } else {
        this.productModeList.splice(this.productModeList.length-1,1)
        this.index = this.productModeList.length-1
        this.addBtnFlag = false
      }
      })
    },
    editProductMode (row, index) {
      this.productModeList[index].flag = false
      this.$nextTick(() => {
        this.bomCheckKey++
        this.addBtnFlag = true
        this.index = index
      })
    },
    editProductInvented (row, index) {
      this.productInventedList[index].flag = false
      this.$nextTick(() => {
        this.bomCheckKey++
        this.addBtnFlag = true
        this.index = index
      })
    },
    delProductInvented (row, index) {
      this.$confirm(`确定对[id=${row.id}]进行删除操作?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if(row.id) {
          this.$http({
            url: this.$http.adornUrl('api/auth/product_invented/delete'),
            method: 'post',
            data: this.$http.adornData({
              'id': row.id
            })
          }).then(({data}) => {
            if (data && data.code === 0) {
              this.productInvented()
              this.$message({
                message: '操作成功',
                type: 'success',
                duration: 1500
              })
            } else {
              this.$message.error(data.msg)
            }
          })
      } else {
        this.productInventedList.splice(this.productInventedList.length-1,1)
        this.index = this.productInventedList.length-1
        this.addBtnFlag = false
      }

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
