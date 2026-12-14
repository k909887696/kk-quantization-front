<template>
    <div class="app-container">
        <div class="filter-container">
            <el-form :inline="true" label-width="110px" label-position="right">
                                        <el-row>
                        <el-form-item label="用户账号:">
                            <el-input v-model="listQuery.userId" placeholder="用户账号" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        <el-form-item label="用户名称:">
                            <el-input v-model="listQuery.userName" placeholder="用户名称" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        <el-form-item label="开通时间:">
                            <el-date-picker v-model="listQuery.joinTimeStart" type="date" format="yyyy-MM-dd" value-format="yyyy-MM-dd" style="width: 150px;" placeholder="选择时间" /> -
                            <el-date-picker v-model="listQuery.joinTimeEnd" type="date" format="yyyy-MM-dd" value-format="yyyy-MM-dd" style="width: 150px;" placeholder="选择时间" />
                        </el-form-item>
                        </el-row>
                        <el-row>
                        <el-form-item label="密码:">
                            <el-input v-model="listQuery.password" placeholder="密码" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        <el-form-item label="账号类型(sm:管理员，su:普通账号）:">
                            <el-input v-model="listQuery.userType" placeholder="账号类型(sm:管理员，su:普通账号）" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        <el-form-item label="创建时间:">
                            <el-date-picker v-model="listQuery.createTimeStart" type="date" format="yyyy-MM-dd" value-format="yyyy-MM-dd" style="width: 150px;" placeholder="选择时间" /> -
                            <el-date-picker v-model="listQuery.createTimeEnd" type="date" format="yyyy-MM-dd" value-format="yyyy-MM-dd" style="width: 150px;" placeholder="选择时间" />
                        </el-form-item>
                        </el-row>
                        <el-row>
                        <el-form-item label="邮箱:">
                            <el-input v-model="listQuery.email" placeholder="邮箱" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        <el-form-item label="所属组织架构:">
                            <el-input v-model="listQuery.parentNodeCode" placeholder="所属组织架构" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        <el-form-item label="账号状态（1：启用，0：禁用）:">
                            <el-input v-model="listQuery.status" placeholder="账号状态（1：启用，0：禁用）" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        </el-row>
                        <el-row>
                        <el-form-item label="操作时间:">
                            <el-date-picker v-model="listQuery.opTimeStart" type="date" format="yyyy-MM-dd" value-format="yyyy-MM-dd" style="width: 150px;" placeholder="选择时间" /> -
                            <el-date-picker v-model="listQuery.opTimeEnd" type="date" format="yyyy-MM-dd" value-format="yyyy-MM-dd" style="width: 150px;" placeholder="选择时间" />
                        </el-form-item>
                        <el-form-item label="操作人:">
                            <el-input v-model="listQuery.opId" placeholder="操作人" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        <el-form-item label="操作人名称:">
                            <el-input v-model="listQuery.opName" placeholder="操作人名称" style="width: 300px;" class="filter-item" @keyup.enter.native="handleFilter" />
                        </el-form-item>
                        </el-row>
                <el-row justify="center" type="flex">
                    <el-button v-waves class="filter-item" type="primary" icon="el-icon-search" @click="getPageList">
                        查询
                    </el-button>
                    <el-button class="filter-item" style="margin-left: 10px;" type="primary" icon="el-icon-document-add" @click="addDataDialog">
                        添加
                    </el-button>
                    <el-button v-waves class="filter-item" type="primary" icon="el-icon-download" @click="getPageList">
                        导出
                    </el-button>
                </el-row>
            </el-form>
        </div>
        <el-table
                :data="list"
                element-loading-text="Loading"
                border
                fit
                highlight-current-row
                style="width: 100%;"
        >
            <template slot="empty">
                {{ empty_tip }}
            </template>
                    <el-table-column align="center" label="用户账号" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.userId }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="用户名称" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.userName }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="开通时间" width="110">
                        <template slot-scope="scope">
                            <i class="el-icon-time" />
                            <span>{{ parseTime(new Date(scope.row.joinTime) ,'{y}-{m}-{d} {h}:{i}:{s}') }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="密码" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.password }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="账号类型(sm:管理员，su:普通账号）" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.userType }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="创建时间" width="110">
                        <template slot-scope="scope">
                            <i class="el-icon-time" />
                            <span>{{ parseTime(new Date(scope.row.createTime) ,'{y}-{m}-{d} {h}:{i}:{s}') }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="邮箱" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.email }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="所属组织架构" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.parentNodeCode }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="账号状态（1：启用，0：禁用）" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.status }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="操作时间" width="110">
                        <template slot-scope="scope">
                            <i class="el-icon-time" />
                            <span>{{ parseTime(new Date(scope.row.opTime) ,'{y}-{m}-{d} {h}:{i}:{s}') }}</span>
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="操作人" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.opId }}
                        </template>
                    </el-table-column>
                    <el-table-column align="center" label="操作人名称" width="150">
                        <template slot-scope="scope">
                            {{ scope.row.opName }}
                        </template>
                    </el-table-column>
            <el-table-column label="" align="center" width="200" class-name="small-padding fixed-width" fixed="right">
                <template slot-scope="{row}">
                    <el-button type="primary" icon="el-icon-edit" size="mini" @click="editDataDialog(row)">
                        编辑
                    </el-button>
                    <el-button type="danger" icon="el-icon-delete" size="mini" @click="deleteData(row)">
                        删除
                    </el-button>
                </template>
            </el-table-column>
        </el-table>
        <pagination v-show="total>0" :total="total" :page.sync="listQuery.pageIndex" :limit.sync="listQuery.pageSize" @pagination="getPageList" />
        <el-dialog title="用户信息编辑" :visible.sync="dialogFormVisible" :close-on-click-modal="false" top="50px">
            <el-form ref="dataForm" class="edit-info-form" :model="temp" label-position="right" label-width="110px" style="width: 400px; margin-left:50px;">
                        <el-form-item label="用户账号" prop="type">
                            <el-input v-model="temp.userId" 
                            :readonly="dialogStatus !== 'insert'" 
                            :disabled="dialogStatus !== 'insert'" 
                            placeholder="用户账号"/>
                        </el-form-item>
                        <el-form-item label="用户名称" prop="type">
                            <el-input v-model="temp.userName"  placeholder="用户名称" />
                        </el-form-item>
                        <el-form-item label="开通时间" prop="type">
                            <el-date-picker v-model="temp.joinTime" type="datetime" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" placeholder="选择时间" />
                        </el-form-item>
                        <el-form-item label="密码" prop="type">
                            <el-input v-model="temp.password"  placeholder="密码" />
                        </el-form-item>
                        <el-form-item label="账号类型(sm:管理员，su:普通账号）" prop="type">
                            <el-input v-model="temp.userType"  placeholder="账号类型(sm:管理员，su:普通账号）" />
                        </el-form-item>
                        <el-form-item label="创建时间" prop="type">
                            <el-date-picker v-model="temp.createTime" type="datetime" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" placeholder="选择时间" />
                        </el-form-item>
                        <el-form-item label="邮箱" prop="type">
                            <el-input v-model="temp.email"  placeholder="邮箱" />
                        </el-form-item>
                        <el-form-item label="所属组织架构" prop="type">
                            <el-input v-model="temp.parentNodeCode"  placeholder="所属组织架构" />
                        </el-form-item>
                        <el-form-item label="账号状态（1：启用，0：禁用）" prop="type">
                            <el-input v-model="temp.status"  placeholder="账号状态（1：启用，0：禁用）" />
                        </el-form-item>
                        <el-form-item label="操作时间" prop="type">
                            <el-date-picker v-model="temp.opTime" type="datetime" format="yyyy-MM-dd HH:mm:ss" value-format="yyyy-MM-dd HH:mm:ss" placeholder="选择时间" />
                        </el-form-item>
                        <el-form-item label="操作人" prop="type">
                            <el-input v-model="temp.opId"  placeholder="操作人" />
                        </el-form-item>
                        <el-form-item label="操作人名称" prop="type">
                            <el-input v-model="temp.opName"  placeholder="操作人名称" />
                        </el-form-item>

            </el-form>
            <div slot="footer" class="dialog-footer">
                <el-button @click="dialogFormVisible = false">
                    取消
                </el-button>
                <el-button type="primary" @click="dialogStatus==='insert'?addData():updateData()">
                    确定
                </el-button>
            </div>
        </el-dialog>
    </div>
</template>

<script>
// import { get_base_data_item_map } from '@/api/quantization/settings'
import { getSyUserPageList, deleteSyUserById, insertSyUser, updateSyUser, getSyUserDetails } from '@/api/quantization/SyUserApi'
import Pagination from '@/components/Pagination' // secondary package based on el-pagination
import { parseTime, renderHeaderTip } from '@/utils/index.js'
import waves from '@/directive/waves' // waves directive
import config from '@/config'
export default {
  components: { Pagination },
  directives: { waves },
  filters: {

  },
  data() {
      return {
          empty_tip: config.table_list_empty_tip,
          list: null,
          total: 0,
          listQuery: {
      userId: undefined,
      userName: undefined,
              joinTimeStart: undefined,
              joinTimeEnd: undefined,
      password: undefined,
      userType: undefined,
              createTimeStart: undefined,
              createTimeEnd: undefined,
      email: undefined,
      parentNodeCode: undefined,
      status: undefined,
              opTimeStart: undefined,
              opTimeEnd: undefined,
      opId: undefined,
      opName: undefined,
          pageIndex: 1,
          pageSize: 10
  },
      dialogFormVisible: false,
          temp: {
          userId: undefined,
          userName: undefined,
          joinTime: undefined,
          password: undefined,
          userType: undefined,
          createTime: undefined,
          email: undefined,
          parentNodeCode: undefined,
          status: undefined,
          opTime: undefined,
          opId: undefined,
          opName: undefined
      },
      dialogStatus: 'insert'
  }
  },
  created() { // 初始化界面
      this.getPageList()
  },
  methods: {
      getPageList() { // 查询列表分页
          getSyUserPageList(this.listQuery).then(response => {
              this.list = response.data === null ? [] : response.data.result
              this.total = response.data === null ? 0 : response.data.totalCount
          })
      },
      deleteData(row) {
          this.$confirm('此操作将永久删除该记录, 是否继续?', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
          }).then(() => {
              deleteSyUserById(row).then(response => {
                  this.dialogFormVisible = false
                  this.getPageList()
              })
          }).catch(() => {
              this.$message({
                  type: 'info',
                  message: '已取消删除!'
              })
          })
      },
      updateData() {
          this.temp.joinTime = new Date(this.temp.joinTime)
          this.temp.createTime = new Date(this.temp.createTime)
          this.temp.opTime = new Date(this.temp.opTime)
          updateSyUser(this.temp).then(response => {
              this.dialogFormVisible = false
              this.getPageList()
          })
      },
      addData() {
          this.temp.joinTime = new Date(this.temp.joinTime)
          this.temp.createTime = new Date(this.temp.createTime)
          this.temp.opTime = new Date(this.temp.opTime)
          insertSyUser(this.temp).then(response => {
              this.dialogFormVisible = false
              this.getPageList()
          })
      },
      editDataDialog(row) {
          this.dialogStatus = 'update'
          getSyUserDetails(row).then(response => {
              this.temp = Object.assign({}, response.data === null ? row : response.data) // copy obj
              this.temp.joinTime = parseTime(new Date(row.joinTime), '{y}-{m}-{d} {h}:{i}:{s}')
              this.temp.createTime = parseTime(new Date(row.createTime), '{y}-{m}-{d} {h}:{i}:{s}')
              this.temp.opTime = parseTime(new Date(row.opTime), '{y}-{m}-{d} {h}:{i}:{s}')

              this.dialogFormVisible = true
          })
      },
      addDataDialog(row) {
          this.dialogStatus = 'insert'
          this.temp = Object.assign({}, row) // copy obj
          this.dialogFormVisible = true
      },
      parseTime: parseTime,
      renderHeaderTip: renderHeaderTip
  }
}
</script>
