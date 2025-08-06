// === Constants ===
const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
const COHORT = "/2507-Batuhan"; // Make sure to change this!
const API = BASE + COHORT;

// === State ===
let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

/** Updates state with all parties from the API */
async function getParties() {
  try {
    const response = await fetch(API + "/events");
    const result = await response.json();
    parties = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with a single party from the API */
async function getParty(id) {
  try {
    const response = await fetch(API + "/events/" + id);
    const result = await response.json();
    selectedParty = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all RSVPs from the API */
async function getRsvps() {
  try {
    const response = await fetch(API + "/rsvps");
    const result = await response.json();
    rsvps = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all guests from the API */
async function getGuests() {
  try {
    const response = await fetch(API + "/guests");
    const result = await response.json();
    guests = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/**
 * POST to add a party with the binary from input fields.
 * @param {*} params 
 */
async function addParty(params) {
  try {
    await fetch(API + '/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    })
    //POST is mutation, so run getParties() to update the UI with changes
    getParties()
  } catch (e) {
    console.error(e);
  }
}

/**
 * DELETE a party with given id
 * @param {*} id 
 */
async function deleteParty(id) {
  try {
    await fetch(API + '/events/' + id, {
      method: 'DELETE',
    })
    //DELETE is mutation, so run getParties() to update the UI with changes
    getParties()
  } catch (e) {
    console.error(e);
  }
}


// === Components ===

/** Party name that shows more details about the party when clicked */
/** Creates <li> here, but but appends on PartyList()*/
function PartyListItem(party) {
  const $li = document.createElement("li");

  if (party.id === selectedParty?.id) {
    $li.classList.add("selected");
  }

  $li.innerHTML = `
    <a href="#selected">${party.name}</a>
  `;
  $li.addEventListener("click", () => getParty(party.id));
  return $li;
}

/** A list of names of all parties */
/** <ul> depending on parties.length, <ul> gets <li>s from and it appends/replaceChildren */
function PartyList() {
  const $ul = document.createElement("ul");
  $ul.classList.add("parties");

  const $parties = parties.map(PartyListItem);
  $ul.replaceChildren(...$parties);

  return $ul;
}

/** Detailed information about the selected party */
function SelectedParty() {
  if (!selectedParty) {
    const $p = document.createElement("p");
    $p.textContent = "Please select a party to learn more.";
    return $p;
  }

  const $party = document.createElement("section");
  $party.innerHTML = `
    <h3>${selectedParty.name} #${selectedParty.id}</h3>
    <time datetime="${selectedParty.date}">
      ${selectedParty.date.slice(0, 10)}
    </time>
    <address>${selectedParty.location}</address>
    <p>${selectedParty.description}</p>
    <GuestList></GuestList>
    <button>Delete Party</button>
  `;
  $party.querySelector("GuestList").replaceWith(GuestList());
  $party.addEventListener('click', () => deleteParty(selectedParty.id))

  return $party;
}

/** List of guests attending the selected party */
function GuestList() {
  const $ul = document.createElement("ul");
  const guestsAtParty = guests.filter((guest) =>
    rsvps.find(
      (rsvp) => rsvp.guestId === guest.id && rsvp.eventId === selectedParty.id
    )
  );

  // Simple components can also be created anonymously:
  const $guests = guestsAtParty.map((guest) => {
    const $guest = document.createElement("li");
    $guest.textContent = guest.name;
    return $guest;
  });
  $ul.replaceChildren(...$guests);

  return $ul;
}

/**
 * Add a form to allow New Party creation 
 * @returns {$form}
 */
function NewPartyForm() {
  const $form = document.createElement('form')
  $form.innerHTML = `
    <label>
      Name
      <input name="name" required value='Batu's Home Party'/>
    </label>
    <label>
      Description
      <input name="description" required value='Party Description Field'/>
    </label>
    <label>
      Date
      <input type='date' name="date" value='2025-08-08' required/>
    </label>
    <label>
      Location
      <input name="location" required value='Detroit, MI'/>
    </label>
    <button>Add Party</button>
  `
  $form.addEventListener('submit', (e) => {
    e.preventDefault()

    const data = new FormData($form)
    const binary = {
      name: data.get('name'),
      description: data.get('description'),
      date: new Date(data.get('date')).toISOString(), //change format to ISO
      location: data.get('location')
    }
    addParty(binary)
  })

  return $form
}

// === Render ===
function render() {
  const $app = document.querySelector("#app");
  $app.innerHTML = `
    <h1>Party Planner Admin</h1>
    <main>
      <section>
        <h2>Upcoming Parties</h2>
        <PartyList></PartyList>
      </section>
      <section id="selected">
        <h2>Party Details</h2>
        <SelectedParty></SelectedParty>
      </section>
      <section>
        <h2>Add a New Party</h2>
        <NewPartyForm></NewPartyForm>
      </section>
    </main>
  `;

  $app.querySelector("PartyList").replaceWith(PartyList());
  $app.querySelector("SelectedParty").replaceWith(SelectedParty());
  $app.querySelector("NewPartyForm").replaceWith(NewPartyForm());

}

async function init() {
  await getParties();
  await getRsvps();
  await getGuests();
  render();
}

init();
