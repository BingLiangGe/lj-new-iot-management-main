<template>
  <el-dialog
    :title="!dataForm.productId ? '新增' : '修改'"
    :close-on-click-modal="false"
    :visible.sync="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
             label-width="80px">
      <el-form-item label="前缀" prop="productCode">
        <el-input v-model="dataForm.prefix" placeholder="前缀"></el-input>
      </el-form-item>
      <el-form-item label="数量" prop="productName">
        <el-input v-model="dataForm.number" placeholder="数量"></el-input>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import axios from 'axios'
import Vue from 'vue'

export default {
  data () {
    return {
      visible: false,
      dataForm: {
        productId: 0,
        prefix: '',
        number: ''
      },
      typeList: [],
      RFList: [],
      IRList: [],
      otherList: [],
      IRShow: false,
      RFShow: false,
      dataRule: {
        prefix: [
          {required: true, message: '前缀不能为空', trigger: 'blur'}
        ],
        number: [
          {required: true, message: '数量不能为空', trigger: 'blur'}
        ]
      }
    }
  },
  mounted () {
  },
  methods: {
    init (row) {
      if (row !== undefined) {
        this.dataForm.productId = row.productId || 0
      }
      this.visible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].resetFields()
        this.dataForm.imagesUrl = undefined
      })
    },
    // 表单提交
    dataFormSubmit () {
      const url = this.$http.adornUrl('api/auth/device/export?productId=' + this.dataForm.productId + '&prefix=' + this.dataForm.prefix + '&number=' + this.dataForm.number);
      this.exportMethod(url)
      this.visible = false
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
          let fileName = datetime + ".xlsx";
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

<style>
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

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
}

.avatar {
  width: 178px;
  height: 178px;
  display: block;
}
</style>
