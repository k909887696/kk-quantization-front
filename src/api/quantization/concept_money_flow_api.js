/**
* 概念资金流向 api接口
*
* @author kk
* @since 2023-05-18
*/
import request from '@/utils/request4View'
import config from '@/config'

// 查询列表分页
export function get_concept_money_flow_page_list(params, isLoading) {
  return request({
    url: config.quantization_api_url + '/quantization/v/vapi/v1/VConceptMoneyFlow/getConceptMoneyFlowPageList',
    method: 'post',
    data: params,
    isLoading
  })
}
// 删除
export function deleteById(params, isLoading) {
  return request({
    url: config.quantization_api_url + '/quantization/v/vapi/v1/VConceptMoneyFlow/deleteConceptMoneyFlowById',
    method: 'post',
    data: params,
    isLoading
  })
}
// 插入
export function insert(params, isLoading) {
  return request({
    url: config.quantization_api_url + '/quantization/v/vapi/v1/VConceptMoneyFlow/insertConceptMoneyFlow',
    method: 'post',
    data: params,
    isLoading
  })
}
// 更新
export function update(params, isLoading) {
  return request({
    url: config.quantization_api_url + '/quantization/v/vapi/v1/VConceptMoneyFlow/updateConceptMoneyFlow',
    method: 'post',
    data: params,
    isLoading
  })
}
// 获取详情
export function get_details(params, isLoading) {
  return request({
    url: config.quantization_api_url + '/quantization/v/vapi/v1/VConceptMoneyFlow/getConceptMoneyFlowDetails',
    method: 'post',
    data: params,
    isLoading
  })
}
