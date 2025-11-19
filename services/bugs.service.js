import { makeId, readJsonFile, writeJsonFile } from './util.service.js'

export const bugService = {
    query,
    getById,
    remove,
    save,
}

const PAGE_SIZE = 3
const bugs = readJsonFile('./data/bugs.json')

function query(filterBy = {}) {
    let filteredBugs = bugs
    console.log(filterBy);

    if (filterBy.txt) {
        console.log(filterBy)
        const regExp = new RegExp(filterBy.txt, 'i')
        filteredBugs = filteredBugs.filter(bug => regExp.test(bug.title))
    }

    if (filterBy.minSeverity) {
        filteredBugs = bugs.filter(bug => bug.severity >= filterBy.minSeverity)
    }

    if (filterBy.paginationOn) {
        const startIdx = filterBy.pageIdx * PAGE_SIZE
        const endtIdx = startIdx + PAGE_SIZE

        filteredBugs = filteredBugs.slice(startIdx, endtIdx)
    }

    return Promise.resolve(filteredBugs)
}

function getById(bugId) {
    const bug = bugs.find(bug => bug._id === bugId)
    if (!bug) return Promise.reject('Bug not found')
    return Promise.resolve(bug)
}

function remove(bugId) {
    const idx = bugs.findIndex(bug => bug._id === bugId)

    if (idx === -1) return Promise.reject('Bug not found')
    bugs.splice(idx, 1)

    return _saveBugs()
}

function save(bug) {
    if (bug._id) {
        const idx = bugs.findIndex(c => c._id === bug._id)
        if (idx === -1) return Promise.reject('Bug not found')
        bugs[idx] = bug
    } else {
        bug._id = makeId()
        bugs.push(bug)
    }
    return _saveBugs()
        .then(() => bug)
}

function _saveBugs() {
    return writeJsonFile('./data/bugs.json', bugs)
}