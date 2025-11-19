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
    // return axios.get(BASE_URL, { params: filterBy })
    //     .then(res => res.data)
    //     .then(bugs => {
    //         if (filterBy.txt) {
    //             const regExp = new RegExp(filterBy.txt, 'i')
    //             bugs = bugs.filter(bug => regExp.test(bug.title))
    //         }

    //         if (filterBy.minSeverity) {
    //             bugs = bugs.filter(bug => bug.severity >= filterBy.minSeverity)
    //         }

    //         if (filterBy.paginationOn){
    //             const startIdx = filterBy.pageIdx * PAGE_SIZE
    //             const endtIdx = startIdx + PAGE_SIZE

    //             bugs = bugs.slice(startIdx, endtIdx)
    //         }
    //         return bugs
    //     })

    console.log(filterBy);

    return axios.get(BASE_URL, { params: filterBy })
        .then(res => res.data)
}

function get(bugId) {
    return axios.get(BASE_URL + '/' + bugId)
        .then(res => res.data)
}

function remove(bugId) {
    return axios.get(BASE_URL + '/' + bugId + '/remove')
}

// function save(bug) {
//     const queryStr = '/save?' +
//         `title=${bug.title}&` +
//         `description=${bug.description}&`+
//         `severity=${bug.severity}&` +
//         `id=${bug._id || ''}`

//     return axios.get(BASE_URL + queryStr)
//         .then(res => res.data)
// }

function save(bug) {
    if (bug._id) {
        return axios.put(BASE_URL + `/${bug._id}`, bug)
            .then(res => res.data)
    } else {
        return axios.post(BASE_URL, bug)
            .then(res => res.data)
    }
}

function getEmptyBug(title = '', severity = '') {
    return { title, description, severity }
}

function getDefaultFilter() {
    return {
        txt: '',
        minSeverity: 0,
        paginationOn: false,
        pageIdx: 0
    }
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

function _createBug(title, severity = 0) {
    const bug = getEmptyBug(title, description, severity)
    bug._id = utilService.makeId()
    return bug
}