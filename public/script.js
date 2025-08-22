//fonction principale
async function run() {
        const reponse = await fetch('/commands')
    const data = await reponse.json();

    const edit = JSON.parse(sessionStorage.getItem("edit"))
    if(!edit) {
        afficherTableau(data)
    } else {
        const id = sessionStorage.getItem("id");
        const command = data.filter(element => element.command_id === id)
        afficherTableau(command)

        const form = document.querySelector('form')

        form.name.value = command[0].name
        form.id.value = command[0].id
        form.services.value = command[0].services
        form.quantity.value = command[0].quantity
        form.statut.value = command[0].statut
        form.date.value = command[0].date

        form.addEventListener("submit",async (e) => {
            e.preventDefault();
            let body = {
                name: form.name.value,
                id: form.id.value,
                services: form.services.value,
                quantity: form.quantity.value,
                statut: form.statut.value,
                date: form.date.value,
                command_id: command[0].command_id
            }

            const reponse = await fetch(`/edit/${command[0].command_id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json"},
                body: JSON.stringify(body)
            })

            const resultat = await reponse.json();
            console.log(resultat)
            if(resultat) {
                alert("la commande a bien été modifiée")
                sessionStorage.removeItem("id");
                sessionStorage.removeItem("edit");
                const a = document.createElement("a")
                a.href = '/'
                setTimeout(a.click(),5000)
            }
        })

    //la partie qui detecte si l"utilisateur a fait un retour en arrièrre pour supprimmer l'ID du sessionStorage

  // On ne supprime que si on est sur "page1"
  if (window.location.pathname === "/") {
    sessionStorage.removeItem("id");
    sessionStorage.removeItem("edit");
    console.log("ID supprimé (retour arrière sur page1)");
  }
;

    
}

const btnApplyFilter = document.querySelector(".apply-filter")

btnApplyFilter.addEventListener('click', () => {
    const statutFilter = document.querySelector("#statut-filter").value;
    const serviceFilter = document.querySelector("#service-filter").value;
    const dateFilter = document.querySelector("#date-filter").value;

    const newData = filter(statutFilter,serviceFilter,dateFilter,data)
    afficherTableau(newData)
})

}

//partie qui gère la popup
document.addEventListener('DOMContentLoaded', () => {
    const filterBtn = document.getElementById('filter-btn');
    const filterPopup = document.getElementById('filter-popup');

    filterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        filterPopup.classList.toggle('active');
    });

    // Fermer la popup si on clique ailleurs
    document.addEventListener('click', (e) => {
        if (filterPopup.classList.contains('active') && !filterPopup.contains(e.target) && e.target !== filterBtn) {
            filterPopup.classList.remove('active');
        }
    });

    search();
    
});

//fonction de recherche
async function search() {
    const searchBarre = document.getElementById('search-input');
    const reponse = await fetch('/commands')
    const data = await reponse.json();

    searchBarre.addEventListener('input',() => {
        const lowerQuery = searchBarre.value.toLowerCase();

        const newData = data.filter(element => 
            element.name.toLowerCase().includes(lowerQuery));

        afficherTableau(newData)
        })
}

//fonction qui affiche le tableau
function afficherTableau(data) {
    
    const tBody = document.querySelector("tbody");
    tBody.innerHTML = ''

    let selectedTr = null; // Pour garder la ligne sélectionnée

    data.forEach(element => {
        let tr = document.createElement('tr')
        tr.innerHTML = `
            <td>${element.name}</td>
            <td>${element.id}</td>
            <td>${element.services}</td>
            <td>${element.quantity}</td>
            <td>${element.statut}</td>
            <td>${element.date}</td>
            <td>${element.command_id}</td>
        `;
        tr.addEventListener('click', function () {
            // Retire le bouton de la ligne précédemment sélectionnée
            if (selectedTr && selectedTr !== tr) {
                const oldBtn = selectedTr.querySelector('.edit-btn');
                if (oldBtn) oldBtn.remove();
            }
            // Supprime tout bouton "modifier" déjà présent sur la ligne actuelle
            const oldBtn = tr.querySelector('.edit-btn');
            if (oldBtn) oldBtn.remove();

            // Crée le bouton "modifier"
            const editBtn = document.createElement('button');
            editBtn.textContent = 'Modifier';
            editBtn.className = 'edit-btn action-btn';
            editBtn.style.marginLeft = '1rem';

            // Ajoute le bouton à la dernière cellule
            tr.lastElementChild.appendChild(editBtn);

            // Empêche la création de plusieurs boutons si on reclique
            editBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                let a = document.createElement("a");
                a.href = `/edit/${element.command_id}`
                sessionStorage.setItem('edit',true);
                sessionStorage.setItem('id',`${element.command_id}`)
                a.click();
            });

            // Met à jour la ligne sélectionnée
            selectedTr = tr;
        });
        tBody.appendChild(tr);
    });
}

//fonction qui filtre les resultat
function filter(statut, services, date, data) {
    let newData = data;
    if(statut !== '') {
        newData = newData.filter(element => element.statut === statut);
    }

    if(services !== '') {
        newData = newData.filter(element => element.services === services)
    }

    if(date !== '') {
        newData = newData .filter(element => element.date === date)
    }

    return newData
    
}

run();
