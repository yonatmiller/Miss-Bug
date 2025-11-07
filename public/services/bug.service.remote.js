import { utilService } from './util.service.js'
import { storageService } from './async-storage.service.js'

const BASE_URL = '/api/bug'
const BUG_KEY = 'bugDB'
_createBugs()

export const bugService = {
    query,
    get,
    remove,
    save,
    getEmptyBug,
    getDefaultFilter,
}

function query(filterBy = {}) {
    return axios.get(BASE_URL)
        .then(res => res.data)
        .then(bugs => {
            if (filterBy.txt) {
                const regExp = new RegExp(filterBy.txt, 'i')
                bugs = bugs.filter(bug => regExp.test(bug.title))
            }

            if (filterBy.minSeverity) {
                bugs = bugs.filter(bug => bug.severity >= filterBy.minSeverity)
            }
            return bugs
        })
}

function get(bugId) {
    return axios.get(BASE_URL + '/' + bugId)
        .then(res => res.data)
}

function remove(bugId) {
    return axios.get(BASE_URL + '/' + bugId + '/remove')
}

function save(bug) {
    const queryStr = '/save?' +
        `vendor=${bug.vendor}&` +
        `speed=${bug.speed}&` +
        `id=${bug._id || ''}`

    return axios.get(BASE_URL + queryStr)
        .then(res => res.data)
}

function getEmptyBug(vendor = '', speed = '') {
    return { vendor, speed }
}

function getDefaultFilter() {
    return { txt: '', minSpeed: '' }
}

function _createBugs() {
    let bugs = utilService.loadFromStorage(BUG_KEY)
    if (!bugs || !bugs.length) {
        bugs = []
        bugs.push(_createBug('audu', 300))
        bugs.push(_createBug('fiak', 120))
        bugs.push(_createBug('subali', 50))
        bugs.push(_createBug('mitsu', 150))
        utilService.saveToStorage(BUG_KEY, bugs)
    }
}

function _createBug(vendor, speed = 250) {
    const bug = getEmptyBug(vendor, speed)
    bug._id = utilService.makeId()
    return bug
}