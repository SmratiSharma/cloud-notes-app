import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import { auth, db } from "./firebase";
import { useState, useEffect } from "react";
import { addDoc, collection, getDocs } from "firebase/firestore";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        getNotes();
      }
    });

    return () => unsubscribe();
  }, []);

  const signup = () => {
    createUserWithEmailAndPassword(auth, email, password)
      .then(() => alert("User Registered"))
      .catch((err) => alert(err.message));
  };

  const login = () => {
    signInWithEmailAndPassword(auth, email, password)
      .then(() => alert("Login Successfully"))
      .catch((err) => alert(err.message));
  };

  const logout = () => {
    signOut(auth);
  };

  const addNote = async () => {
    await addDoc(collection(db, "notes"), {
      text: note,
      userId: user.uid,
    });
    setNote("");
    getNotes();
  };

  const getNotes = async () => {
    const querySnapshot = await getDocs(collection(db, "notes"));
    const data = querySnapshot.docs.map((doc) => doc.data());
    setNotes(data);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Cloud Notes App</h2>

      {user ? (
        <>
          <h3>Welcome {user.email}</h3>
          <button onClick={logout}>Logout</button>
          <input
            type="text"
            placeholder="Enter note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <button onClick={addNote}>Add Note</button>

          <ul>
            {notes.map((n, index) => (
              <li key={index}>{n.text}</li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <input
            type="email"
            placeholder="Enter Email"
            onChange={(e) => setEmail(e.target.value)}
          />
          <br />
          <br />

          <input
            type="password"
            placeholder="Enter Password"
            onChange={(e) => setPassword(e.target.value)}
          />
          <br />
          <br />

          <button onClick={signup}>Sign Up</button>
          <button onClick={login}>Login</button>
        </>
      )}
    </div>
  );
}

export default App;
