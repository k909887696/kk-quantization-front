<template>
  <div class="trade-calendar">
    <el-calendar v-model="currentDate">
      <template slot="dateCell" slot-scope="{ date }">
        <div class="tc-cell" :class="{ 'tc-readonly': readonly }" @click="handleDateClick(date)">
          <div class="tc-day">{{ date.getDate() }}</div>
          <template v-if="getRecord(date)">
            <div class="tc-status" :class="getRecord(date).isOpen == 1 ? 'tc-open' : 'tc-closed'">
              {{ getRecord(date).isOpen == 1 ? '交易' : '休市' }}
            </div>
            <div v-if="getRecord(date).pretradeDate" class="tc-pre">
              上一交易日 {{ getRecord(date).pretradeDate }}
            </div>
          </template>
        </div>
      </template>
    </el-calendar>
  </div>
</template>

<script>
import { getTradeCalPageList } from '@/api/quantization/TradeCalApi'
import { parseTime } from '@/utils/index.js'

export default {
  name: 'TradeCalendar',
  props: {
    value: { type: Date, default: () => new Date() },
    exchange: { type: String, default: undefined },
    isOpen: { type: [String, Number], default: undefined },
    readonly: { type: Boolean, default: false }
  },
  data() {
    return {
      currentDate: this.value,
      calendarList: []
    }
  },
  watch: {
    value(val) {
      if (val && (!this.currentDate || val.getTime() !== this.currentDate.getTime())) {
        this.currentDate = val
      }
    },
    currentDate() {
      this.$emit('input', this.currentDate)
      this.loadData()
    },
    exchange() {
      this.loadData()
    },
    isOpen() {
      this.loadData()
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    loadData() {
      const d = this.currentDate || new Date()
      const year = d.getFullYear()
      const month = d.getMonth() + 1
      const params = {
        calDateStart: parseTime(new Date(year, month - 1, 1), '{y}{m}{d}'),
        calDateEnd: parseTime(new Date(year, month, 0), '{y}{m}{d}'),
        pageIndex: 1,
        pageSize: 9999
      }
      if (this.exchange) params.exchange = this.exchange
      if (this.isOpen !== undefined && this.isOpen !== null && this.isOpen !== '') params.isOpen = this.isOpen
      getTradeCalPageList(params).then(response => {
        const data = response.data || {}
        this.calendarList = data.result || []
      })
    },
    getRecord(date) {
      if (!date || !this.calendarList) return null
      const day = parseTime(date, '{y}{m}{d}')
      return this.calendarList.find(item => item.calDate === day) || null
    },
    handleDateClick(date) {
      if (this.readonly) return
      const record = this.getRecord(date)
      this.$emit('date-click', { date: date, record: record, calDate: parseTime(date, '{y}{m}{d}') })
    },
    parseTime: parseTime
  }
}
</script>

<style scoped>
.trade-calendar .el-calendar-day {
  height: 84px;
  padding: 4px;
}
.tc-cell {
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.tc-cell.tc-readonly {
  cursor: default;
}
.tc-day {
  font-size: 14px;
  line-height: 20px;
}
.tc-status {
  margin-top: 2px;
  font-size: 12px;
}
.tc-open {
  color: #67c23a;
}
.tc-closed {
  color: #909399;
}
.tc-pre {
  margin-top: 2px;
  font-size: 11px;
  line-height: 14px;
  color: #909399;
}
</style>
