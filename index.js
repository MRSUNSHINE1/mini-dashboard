const express = require("express");
const morgan = require("morgan");
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

const { engine } = require("express-handlebars");
const { readFile, writeFile } = require("./fileFonction")
const { v4 } = require("uuid")

//configuration handlebars
app.engine("handlebars",engine());
app.set("view engine", "handlebars");
app.set("views","./views");

app.use(morgan('dev'))
app.use(express.static('public'))
app.use(express.urlencoded({ extended: true }))
app.use(express.json())


app.get('/', (req,res) => {
    res.render("home")
})

app.get('/commands',(req,res) => {
    const commands = readFile('data')
    res.json(commands)
})

app.post('/commands',(req,res) => {
    console.log(req.body)
    const commands = readFile('data')
    let command = req.body

    command.command_id = v4()
    
    commands.push(command)
    if(writeFile('data',commands)) {
        res.status(300).redirect('/')
    } else {
        res.send('null')
    }
    
})

app.get('/edit/:id',(req,res) => {
    try {
        const data = readFile('data');
        const command = data.filter(element => element.command_id === req.params.id)
        res.render("edit")
    } catch (error) {
        console.error(error)
        res.status(500).send('erreur du serveur consulter le terminal !')
    }
})

app.patch('/edit/:id',(req,res) => {
    try {
        const data = readFile('data');
        let index = data.findIndex(element => element.command_id === req.params.id)
        data[index] = req.body
        const resultat = writeFile('data',data)
        res.send(resultat)
    } catch (error) {
        console.error(error)
        res.status(500).send('erreur du serveur consulter le terminal !')
    }
})

app.listen(port,() => {
    console.log(`le serveur est lancée à l'adresse http://localhost:${port}`)
})