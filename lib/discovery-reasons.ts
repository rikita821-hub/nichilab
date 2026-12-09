export type CandidateFailure='not_returned'|'request_rejected'|'lookup_failed';
export function candidateFailure(code:string):CandidateFailure{
 return code==='META_REQUEST_FAILED_100'?'request_rejected':'lookup_failed';
}
export function candidateFailureText(reason?:CandidateFailure){
 switch(reason){
  case 'not_returned':return '公式APIの応答に、このアカウントの情報が含まれていませんでした。原因は特定できません。';
  case 'request_rejected':return '公式APIが情報の取得を受け付けませんでした（コード100）。アカウントの種類や名前変更など、詳しい原因は特定できません。';
  case 'lookup_failed':return '情報を取得する処理でエラーが起きました。アカウント側の原因か、一時的な通信の問題かは特定できません。';
  default:return 'この保存済み候補には、失敗理由が記録されていません。理由を調べるための有料検索は自動実行しません。';
 }
}
