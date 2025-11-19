import express from 'express'
import path from 'path'

import { makeId } from './services/util.service.js'
import { bugService } from './services/bugs.service.js'
import { loggerService } from './services/logger.service.js'
import cookieParser from 'cookie-parser'
import { log } from 'console'

const app = express()
app.use(express.static('public'))
app.use(express.json())
app.use(cookieParser())

app.set('query parser', 'extended')

app.get('/api/bug', (req, res) => {
        
    const filterBy = {
        txt: req.query.txt || '',
        minSeverity: +req.query.minSeverity || '',
        paginationOn: req.query.paginationOn === 'true',
        pageIdx: +req.query.pageIdx || 0,
    }
    bugService.query(filterBy).then(bugs => res.send(bugs))
})

function parseQueryParams(queryParams) {
    const filterBy = {
        txt: queryParams.txt || '',
        minSeverity: +queryParams.minSeverity || 0,
        labels: queryParams.labels || [],
    }

    const sortBy = {
        sortField: queryParams.sortField || '',
        sortDir: +queryParams.sortDir || 1,
    }
    
    const pagination = {
        pageIdx: queryParams.pageIdx !== undefined ? +queryParams.pageIdx || 0 : queryParams.pageIdx,
        pageSize: +queryParams.pageSize || 3,
    }

    return { filterBy, sortBy, pagination }
}

app.get('/api/bug/:id', (req, res) => {
    const bugId = req.params.id
    const { visitBugIds = [] } = req.cookies

    if (!visitBugIds.includes(bugId)) visitBugIds.push(bugId)
	if (visitBugIds.length > 3) return res.status(429).send('Wait for a bit')

	res.cookie('visitBugIds', visitBugIds, { maxAge: 1000 * 10 })
	
	bugService
		.getById(bugId)
		.then(bug => res.send(bug))
		.catch(err => {
			loggerService.error(err)
			res.status(404).send(err)
		})
})

app.delete('/api/bug/:id', (req, res) => {
    const bugId = req.params.id

    bugService.remove(bugId)
        .then(() => res.send('OK'))
        .catch(err => {
            loggerService.error(err)
            res.status(404).send(err)
        })
})

app.put('/api/bug/:id', (req, res) => {
    const { _id, title, description, severity } = req.body
    const bug = { _id, title, description, severity: +severity }

    bugService.save(bug)
        .then(bug => res.send(bug))
        .catch(err => {
            loggerService.error(err)
            res.status(404).send(err)
        })
})

app.post('/api/bug', (req, res) => {
    const { title, description, severity } = req.body
    const bug = { title, description, severity: +severity }

    bugService.save(bug)
        .then(bug => res.send(bug))
        .catch(err => {
            loggerService.error(err)
            res.status(404).send(err)
        })
})

// app.get('/*all', (req, res) => {
// 	res.sendFile(path.resolve('public/index.html'))
// })

app.get('/', (req, res) => res.send('hello there'))
app.listen(3030, () => console.log('Server ready at port 3030'))