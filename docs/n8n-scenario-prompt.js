// n8n Function node code
// Input example (from previous node):
// {
//   "scenarioType": "사랑니",
//   "scenarioDetail": "인접치 충치"
// }
//
// Output:
// {
//   "prompt": "...generated prompt...",
//   "imageBase64": "data:image/jpeg;base64,..."
// }

const basePrompt =
  'Dental panoramic X-ray style, realistic, high-resolution, high-contrast, clean background, no text, no watermark.'

const scenarioMap = {
  사랑니: {
    '인접치 충치': 'Impacted lower third molar adjacent to the second molar with contact caries on the adjacent tooth.',
    함치성낭: 'Impacted wisdom tooth with a well-defined radiolucent cystic lesion around the crown.',
    치관주위염: 'Partially erupted wisdom tooth with signs consistent with pericoronitis around the crown area.',
  },
  임플란트: {
    '후방치 근심경사화':
      'Posterior tooth shows mesial tipping adjacent to a missing implant site in the posterior region.',
    '대합치 정출': 'Opposing tooth shows supraeruption due to missing implant or missing opposing tooth.',
  },
  잇몸치료: {
    '골레벨 감소': 'Generalized alveolar bone level loss around multiple teeth, consistent with periodontitis.',
  },
  충치치료: {
    '충치 범위 확대':
      'Large caries progression on a molar with radiolucency extending into dentin and approaching the pulp.',
  },
}

return items.map(item => {
  const scenarioType = String(item.json.scenarioType || '').trim()
  const scenarioDetail = String(item.json.scenarioDetail || '').trim()

  let prompt = basePrompt

  if (scenarioType && scenarioMap[scenarioType]) {
    const detailMap = scenarioMap[scenarioType]
    if (scenarioDetail && detailMap[scenarioDetail]) {
      prompt = `${basePrompt} ${detailMap[scenarioDetail]}`
    } else if (scenarioDetail) {
      prompt = `${basePrompt} ${scenarioType} 관련 소견이며 세부정보는 "${scenarioDetail}"를 반영.`
    } else {
      prompt = `${basePrompt} ${scenarioType} 관련 소견을 강조.`
    }
  } else if (scenarioType || scenarioDetail) {
    const typeText = scenarioType || '치과'
    if (scenarioDetail) {
      prompt = `${basePrompt} ${typeText} 관련 소견이며 세부정보는 "${scenarioDetail}"를 반영.`
    } else {
      prompt = `${basePrompt} ${typeText} 관련 소견을 강조.`
    }
  }

  item.json.prompt = prompt

  // Convert incoming binary image to base64 data URL to avoid binary payload issues.
  // Assumes the file field name is "file" (adjust if your n8n binary key differs).
  const binaryKey = item.binary?.file ? 'file' : Object.keys(item.binary || {})[0]
  if (binaryKey && item.binary?.[binaryKey]?.data) {
    const mimeType = item.binary[binaryKey].mimeType || 'application/octet-stream'
    const base64 = item.binary[binaryKey].data
    item.json.imageBase64 = `data:${mimeType};base64,${base64}`
  }

  return item
})
