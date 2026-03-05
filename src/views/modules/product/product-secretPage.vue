<!-- page-detail -->
<!-- 2021-07-07 10:12 -->
<template>
  <div class="product-detail">
    <div class="top-back">
      <el-button @click="go" type="text" class="top-btn"><h3><i class="el-icon-back"></i></h3></el-button>
      <span class="top-text"><h3>{{ dataForm.productName + '生成三元组' }}</h3></span>
    </div>
    <el-tabs v-model="tabsActive" >
      <!-- 功能定义 -->
      <el-tab-pane label="产品模板" name="mode">
        <div class="thing-form">
          <el-button type="primary" round @click="confirmDevKey('mode')" class="btn-save">生成三元组</el-button>
        </div>
        <el-table border :data="productModeList" :key="bomCheckKey" :stripe="false">
          <el-table-column label="产品id">
            <template slot-scope="row">
              <el-input
                type="text"
                placeholder="产品id"
                :disabled="row.row.flag"
                v-model="row.row.modeName"
              />
            </template>
          </el-table-column>
          <el-table-column label="设备id">
            <template slot-scope="row">
              <el-input
                type="text"
                :disabled="row.row.flag"
                placeholder="设备id"
                v-model="row.row.modeCode"
              />
            </template>
          </el-table-column>
          <el-table-column label="秘钥">
            <template slot-scope="row">
              <el-input
                type="textarea"
                :rows="6"
                :disabled="row.row.flag"
                placeholder="秘钥"
                v-model="row.row.thingModel"
              />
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
  name: 'product-secretPage',
  data() {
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
  mounted() {
    this.dataForm = this.$route.query.row
    console.log(this.dataForm)
  },
  methods: {
    // 返回上一页
    go() {
      this.$router.go(-1)
    },
    // 设备按键保存
    confirmDevKey(val) {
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
</style>
