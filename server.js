const express = require("express");
const fs = require("fs").promises;

const app = express();
const PORT = 3000;
const FILE = "contact.json";

app.use(express.json());

// helpers
async function readContacts() {
  try {
    const data = await fs.readFile(FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeContacts(data) {
  await fs.writeFile(FILE, JSON.stringify(data, null, 4));
}

//get all contacts
app.get("/contacts", async (req, res) => {
  const contacts = await readContacts();
  res.json(contacts);
});

//get contact by name
app.get("/contacts/:name", async (req, res) => {
  const contacts = await readContacts();
  const contact = contacts.find((c) => c.name === req.params.name);

  if (!contact) {
    return res.status(404).json({ message: "Contact not found" });
  }

  res.json(contact);
});

//add new contact
app.post("/contacts", async (req, res) => {
  const { name, phone } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ message: "Name and phone are required" });
  }
  const contacts = await readContacts();
  const newContact = {
    id: Date.now().toString(),
    name,
    phone,
  };

  contacts.push(newContact);
  await writeContacts(contacts);

  res.status(201).json(newContact);
});

// delete contact
app.delete("/contacts/:id", async (req, res) => {
  const contacts = await readContacts();
  const filtered = contacts.filter((c) => c.id !== req.params.id);

  if (contacts.length === filtered.length)
    return res.status(404).json({ message: "Contact not found" });

  await writeContacts(filtered);
  res.json({ message: "Contact deleted" });
});

// start server
app.listen(PORT, () => {
  console.log(`Async API running at http://localhost:${PORT}`);
});
