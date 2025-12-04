import { Contents } from './contents'
import './style.css'

document.querySelectorAll('.js-main').forEach((val,i) => {
  new Contents({
    el:val,
    id:i,
  })
})

