const updateDialog = document.createElement('dialog')
updateDialog.className = 'lex-update'
updateDialog.lang = 'ru'
updateDialog.setAttribute('aria-labelledby', 'update-title')
updateDialog.innerHTML = `
 <div class="update-art" aria-hidden="true"></div>
 <div class="update-body">
  <h2 id="update-title"></h2>
  <p class="update-caption" role="status"></p>
  <div class="update-meter" hidden>
   <progress max="100" aria-label="Прогресс текущего этапа"></progress>
   <span class="update-percent" aria-hidden="true"></span>
  </div>
  <div class="update-actions">
   <button class="outline" type="button">Позже</button>
   <button class="primary" type="button"></button>
  </div>
 </div>`
document.body.append(updateDialog)
updateDialog.querySelector('.update-art').innerHTML = dressed()
const updateStage = {
 checkFailed: ['Повторить', 'check'],
 current: ['Закрыть', 'dismiss'],
 offer: ['Скачать', 'download'],
 failed: ['Повторить', 'download'],
 ready: ['Установить', 'install'],
 permission: ['Открыть настройки', 'permission'],
 complete: ['Закрыть', 'dismiss']
}
const updateWorking = new Set(['checking', 'download', 'verify', 'prepare', 'confirm', 'install'])
updateDialog.querySelector('.outline').onclick = () => dev?.updateAction('dismiss')
updateDialog.addEventListener('cancel', event => {
 event.preventDefault()
 dev?.updateAction('dismiss')
})
window.renderLexiUpdate = ({phase, caption, version, percent}) => {
 if (!phase) {
  if (updateDialog.open) updateDialog.close()
  return
 }
 const title = updateDialog.querySelector('h2')
 const label = version ? 'Лекси ' + version : 'Обновление Лекси'
 if (title.textContent !== label) title.textContent = label
 const status = updateDialog.querySelector('.update-caption')
 if (status.textContent !== caption) status.textContent = caption
 const meter = updateDialog.querySelector('.update-meter')
 meter.hidden = !updateWorking.has(phase) && phase !== 'complete'
 const progress = meter.querySelector('progress')
 if (percent >= 0) progress.value = percent
 else progress.removeAttribute('value')
 meter.querySelector('.update-percent').textContent = percent >= 0 ? percent + '%' : ''
 const actions = updateDialog.querySelector('.update-actions')
 const action = updateStage[phase]
 actions.hidden = !action
 if (action) {
  const button = actions.querySelector('.primary')
  button.textContent = action[0]
  button.onclick = () => dev?.updateAction(action[1])
  actions.querySelector('.outline').hidden = phase === 'complete' || phase === 'current'
 }
 if (!updateDialog.open) updateDialog.showModal()
}
dev?.updatePanelReady?.()
