// Seeded vector landscape. Run with Node and pipe to a file to regenerate the master SVG.
let seed = 98765
function rnd(n = 1) {
  seed = (seed * 16807) % 2147483647
  return (n * seed) / 2147483647
}
let doc =
  '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1080 280" width="2700" height="700">'
const r = (n) => Math.round(n * 10) / 10
function gradient(id, colors, x = false) {
  doc += '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x ? 1 : 0) + '" y2="' + (x ? 0 : 1) + '">'
  colors.forEach(
    (color, i) =>
      (doc +=
        '<stop offset="' +
        i / (colors.length - 1) +
        '" stop-color="' +
        color.split('/')[0] +
        '" stop-opacity="' +
        (color.split('/')[1] || 1) +
        '"/>'),
  )
  doc += '</linearGradient>'
}
const path = (d, color, op = 1) =>
  (doc += '<path d="' + d + '" fill="' + color + '" opacity="' + r(op) + '"/>')
const ellipse = (x, y, a, b, c, op = 1) =>
  (doc +=
    '<ellipse cx="' +
    r(x) +
    '" cy="' +
    r(y) +
    '" rx="' +
    r(a) +
    '" ry="' +
    r(b) +
    '" fill="' +
    c +
    '" opacity="' +
    r(op) +
    '"/>')
const group = (transform) => (doc += '<g transform="' + transform + '">')
const end = () => (doc += '</g>')
gradient('sky', ['#f1e1ec', '#ffded5', '#ffe5c9', '#fff2db'])
gradient('sun', ['#ff9587', '#ffc8a3'])
gradient('lake', ['#ffddc4', '#f0c5c7', '#c5b7d3'])
gradient('fuji', ['#867eaf', '#b89cca', '#f6c6c5'])
gradient('light', ['#ffa192', '#fcd2bb'])
gradient('mist', ['#ffcabb/0', '#ffd5be'])
gradient('fade', ['#fff2f1', '#fff2f1/0.97', '#fff2f1/0.72', '#fff2f1/0.28', '#fff2f1/0'], true)
path('M0 0H1080V280H0Z', 'url(#sky)')
ellipse(368, 111, 54, 54, 'url(#sun)')
for (let i = 0; i < 50; i++) {
  const x = rnd(1080),
    y = rnd(140)
  ellipse(x, y, 18 + rnd(110), 0.2 + rnd(1.3), '#fff6e7', 0.3 + rnd(0.6))
}
function cloud(x, y, w) {
  for (let i = 0; i < 22; i++) {
    const t = rnd(1)
    ellipse(x + w * t, y - rnd(10) * Math.sin(t * Math.PI), rnd(39) + 4, 1 + rnd(4), '#fff2de', 0.55)
  }
}
cloud(153, 121, 212)
cloud(576, 51, 150)
cloud(626, 105, 253)
cloud(417, 85, 50)
function ridge(y, amp, phase, color, base, grain = 1) {
  let d = 'M0 ' + base
  for (let x = 0; x <= 1080; x += 2) {
    const v =
      y +
      amp * (Math.sin(x / 72 + phase) + 0.4 * Math.sin(x / 27 + phase * 4) + 0.2 * Math.sin(x / 11)) +
      rnd(grain)
    d += 'L' + x + ' ' + r(v)
  }
  path(d + 'V' + base + 'Z', color)
}
ridge(146, 18, 2, '#f2b7ba', 218, 3)
path(
  'M205 202Q415 151 519 65L527 64L533 59L540 61L552 58L562 60L569 59L577 64Q685 158 875 181L874 204Z',
  'url(#fuji)',
)
path(
  'M251 194Q428 143 519 65L527 64L533 59L540 61L553 58L562 60L547 78L547 90L528 112L543 88L543 77L518 97L495 128L469 146L502 107L473 124L444 148L458 129L416 154L384 155Z',
  'url(#light)',
)
path(
  'M419 131Q473 104 519 65L527 64L533 59L540 61L552 58L562 60L569 59L577 64Q609 93 667 126L613 104L594 90L615 113L602 107L621 129L581 96L565 77L578 106L568 96L564 98L558 82L553 87L554 109L548 99L549 77L536 89L525 89L497 115L515 91L495 103L481 105L461 118Z',
  '#fff6ec',
)
path(
  'M539 61L550 61L558 60L580 68L576 68L592 84L568 69L570 77L565 69L551 74L546 70L546 77L527 84L541 69Z',
  '#e6d9ee',
)
for (let i = 0; i < 24; i++) {
  const x = 457 + rnd(181),
    y = 110 + rnd(36),
    k = (x - 550) / 2
  path(
    'M' + r(x) + ' ' + r(y) + 'l' + r(k) + ' 31l' + r(7 - k) + ' -27Z',
    x < 540 ? '#fff2cf' : '#746694',
    rnd(0.24),
  )
}
path('M270 114H900V208H270Z', 'url(#mist)')
cloud(335, 153, 204)
cloud(598, 146, 201)
ridge(171, 13, 3, '#d69fb2', 204, 2)
ridge(183, 17, 0.1, '#b794b3', 209, 2)
ridge(202, 10, 1, '#9586ab', 214, 3)
path('M0 208H1080V280H0Z', 'url(#lake)')
for (let i = 0; i < 280; i++) {
  const x = rnd(1000),
    y = 209 + rnd(71)
  ellipse(
    x,
    y,
    2 + rnd(51),
    0.3 + rnd(1.1),
    Math.abs(x - 368) < 42 ? '#fff8db' : rnd() > 0.5 ? '#ffdfd2' : '#978ab0',
    0.25 + rnd(0.45),
  )
}
for (let i = 0; i < 44; i++)
  ellipse(369 + rnd(90) - 45, 209 + rnd(70), 1 + rnd(27), rnd(1.2), '#fff9dc', 0.85)
function pine(x, y, h, col) {
  group('translate(' + r(x) + ' ' + r(y) + ') scale(' + r(h / 28) + ')')
  path(
    'M0 0L-.6 -8L-6 -6L-3 -11L-5 -10L-2 -16L-4 -15L-1 -22L-2 -21L0 -29L2 -21L1 -22L4 -16L2 -17L5 -11L3 -12L6 -7L.5 -8L1 0Z',
    col,
  )
  end()
}
function shore(start, cy, a, col, tree) {
  let d = 'M' + (start - 110) + ' 280'
  for (let i = 0; i < 10; i++) {
    const x = start - 110 + i * 11,
      y = r(280 - ((280 - cy) * i) / 10)
    d += 'L' + (x - 12) + ' ' + y + 'L' + (x + 16) + ' ' + (y - 1)
  }
  for (let x = start; x < 1084; x += 3) {
    let y = cy - (x - start) * a + 2 * Math.sin(x / 15) + rnd(4)
    d += 'L' + x + ' ' + r(y)
    if (rnd() > 0.21) pine(x, y + 5, 5 + (rnd(tree) * (x - start)) / (1080 - start), col)
  }
  path(d + 'V280Z', col)
}
shore(545, 232, 0.19, '#9a7896', 48)
shore(638, 242, 0.19, '#705f83', 74)
function roof(y, w) {
  group('translate(0 ' + y + ') scale(' + w / 50 + ' 1)')
  path('M-49 0Q-27 6 0 -17Q26 6 49 0L42 5H-41Z', '#5a4363')
  path('M-50 -3Q-23 2 0 -16Q21 3 50 -3L47 1Q15 7 0 -12Q-20 5-47 1Z', '#44395c')
  path('M-40 4H40L28 9H-28Z', '#ae5460')
  path('M-31 6H31V9H-31Z', '#523757')
  for (let x = -30; x <= 30; x += 4) path('M' + x + ' 5h2v3h-2Z', '#ffab7d')
  for (const x of [-44, 44]) path('M' + x + ' 2v4l-1 4h3l-1 -4V2Z', '#684a68')
  end()
}
group('translate(794 57)')
path('M-1 60L0 -11L2 55Z', '#433c59')
for (let i = 0; i < 10; i++) ellipse(0, 5 + i * 2.9, 2.1 + i * 0.32, 1.1, '#483956')
ellipse(0, 1, 2, 3, '#e6916d')
path('M-6 53L0 30L6 53Z', '#4a3d5d')
for (let i = 0; i < 5; i++) {
  const y = 50 + i * 23,
    w = 17 + i * 2.4
  path('M-' + r(w) + ' ' + y + 'h' + r(w * 2) + 'v32h-' + r(w * 2) + 'Z', '#7e4050')
  for (let x = -w + 1; x < w - 1; x += 6) {
    path('M' + r(x) + ' ' + (y + 8) + 'h4v14h-4Z', x < -1 ? '#ffbe89' : '#f9987a')
    path('M' + r(x) + ' ' + (y + 14) + 'h4v1h-4Z', '#963d53')
  }
  path('M-' + r(w + 4) + ' ' + (y + 19) + 'h' + r(2 * w + 8) + 'v4h-' + r(2 * w + 8) + 'Z', '#473554')
  roof(y, 34 + i * 5)
}
end()
shore(690, 258, 0.2, '#4d4467', 67)
for (let i = 0; i < 44; i++) {
  const x = 700 + rnd(362),
    y = 242 - (x - 700) * 0.18 - rnd(34)
  ellipse(x, y, 11 + rnd(14), 8 + rnd(12), '#bf7895')
  for (let k = 0; k < 23; k++)
    ellipse(
      x + rnd(36) - 19,
      y + rnd(16) - 17,
      rnd(8) + 0.5,
      rnd(6) + 0.3,
      rnd() > 0.4 ? '#eb8fac' : '#f9afba',
    )
}
shore(782, 279, 0.25, '#393655', 48)
for (let i = 0; i < 10; i++) {
  group(
    'translate(' +
      r(373 + rnd(164)) +
      ' ' +
      r(35 + rnd(42)) +
      ') scale(' +
      r(0.3 + rnd(0.8)) +
      ') rotate(' +
      r(rnd(24) - 12) +
      ')',
  )
  path('M-9 -4Q-3 -4 0 0Q6 -5 10 -4Q5 -3 0 2Q-3 -2-9 -4', '#774f6a')
  end()
}
path(
  'M1083 229Q1049 184 1012 104Q962 95 934 58L963 81L1004 88L973 40L900 18L882 0L968 19L941 -2H982L998 27L1025 58L1044 78L1081 83Z',
  '#503253',
)
path(
  'M1080 16Q1010 6 920 41L830 30L791 50L698 34L787 43L831 24L876 21L806 -5L826 0L921 29L1004 2Z',
  '#593455',
)
path('M1068 131L1009 122L955 144L904 141L952 140L998 111ZM978 80L918 74L874 94L917 69L958 72Z', '#603955')
const palette = ['#ef7794', '#f98daa', '#ffabc0', '#ffc6ce', '#ffe3dd', '#fff4e4']
for (let i = 0; i < 6; i++) {
  doc += '<g id="flower' + i + '">'
  for (let p = 0; p < 5; p++) {
    group('rotate(' + 72 * p + ')')
    path('M0 0C-2 -1 -6 -5 -2 -9L0 -7L2 -9C6 -5 2 -1 0 0', palette[i])
    path('M0 0L-1 -4L0 -3L1 -5Z', '#cf486d', 0.5)
    end()
  }
  ellipse(0, 0, 1.35, 1.35, '#ffbf68')
  end()
}
function cluster(x, y, w, h, n) {
  for (let i = 0; i < n; i++) {
    const t = rnd(Math.PI * 2),
      d = Math.sqrt(rnd())
    const ax = r(x + Math.cos(t) * d * w),
      ay = r(y + Math.sin(t) * d * h)
    if (i < n * 0.46) ellipse(ax, ay, 1 + rnd(7), 1 + rnd(7), palette[Math.floor(rnd(4))], 0.8)
    else
      doc +=
        '<use xlink:href="#flower' +
        Math.min(5, Math.floor(rnd(4) + (i / n) * 2)) +
        '" transform="translate(' +
        ax +
        ' ' +
        ay +
        ') scale(' +
        r(0.15 + rnd(0.88)) +
        ') rotate(' +
        r(rnd(55)) +
        ')"/>'
  }
}
for (const p of [
  [1001, 2, 153, 38, 403],
  [808, 2, 135, 33, 311],
  [695, 16, 53, 24, 125],
  [741, 44, 45, 17, 100],
  [862, 33, 43, 20, 88],
  [964, 60, 71, 29, 200],
  [1056, 103, 38, 80, 170],
  [920, 81, 39, 15, 96],
  [979, 129, 51, 22, 114],
  [920, 146, 31, 17, 56],
  [1053, 249, 116, 51, 303],
  [922, 278, 144, 31, 218],
])
  cluster(...p)
cluster(875, 211, 126, 18, 190)
cluster(1004, 182, 90, 22, 140)
for (let i = 0; i < 58; i++) {
  group(
    'translate(' +
      r(290 + rnd(790)) +
      ' ' +
      r(rnd(280)) +
      ') rotate(' +
      r(rnd(360)) +
      ') scale(' +
      r(0.25 + rnd(0.68)) +
      ')',
  )
  path('M0 0Q-7 -6 -2 -12L0 -10L2 -12Q5 -4 0 0', palette[Math.floor(rnd(5))], 0.9)
  end()
}
path('M0 0H383V280H0Z', 'url(#fade)')
console.log(doc + '</svg>')
