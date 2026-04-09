// import {
//   createUserWithEmailAndPassword,
//   signInWithEmailAndPassword,
//   onAuthStateChanged,
//   signOut,
// } from "firebase/auth";
// import { auth, db } from "./firebase";
// import { useState, useEffect } from "react";
// import {
//   deleteDoc,
//   doc,
//   query,
//   addDoc,
//   collection,
//   getDocs,
//   where,
//   serverTimestamp,
//   orderBy,
// } from "firebase/firestore";

// function App() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [user, setUser] = useState(null);
//   const [note, setNote] = useState("");
//   const [notes, setNotes] = useState([]);

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
//       setUser(currentUser);
//       if (currentUser) {
//         getNotes(currentUser);
//       }
//     });

//     return () => unsubscribe();
//   }, []);

//   const signup = () => {
//     createUserWithEmailAndPassword(auth, email, password)
//       .then(() => alert("User Registered"))
//       .catch((err) => alert(err.message));
//   };

//   const login = () => {
//     signInWithEmailAndPassword(auth, email, password)
//       .then(() => alert("Login Successfully"))
//       .catch((err) => alert(err.message));
//   };

//   const logout = () => {
//     signOut(auth);
//   };

//   const addNote = async () => {
//     if (!note.trim()) return;
//     await addDoc(collection(db, "notes"), {
//       text: note,
//       userId: user.uid,
//       createdAt: serverTimestamp(),
//     });
//     setNote("");
//     getNotes(user);
//   };

//   const getNotes = async (currentUser) => {
//     const q = query(
//       collection(db, "notes"),
//       where("userId", "==", currentUser.uid),
//       orderBy("createdAt", "desc"),
//     );

//     const querySnapshot = await getDocs(q);
//     const data = querySnapshot.docs.map((doc) => ({
//       id: doc.id,
//       ...doc.data(),
//     }));
//     setNotes(data);
//   };

//   const deleteNote = async (id) => {
//     await deleteDoc(doc(db, "notes", id));
//     getNotes(user);
//   };

//   return (
//     <div style={{ padding: "20px", maxWidth: "400px", margin: "auto" }}>
//       <h2>Cloud Notes App</h2>

//       {user ? (
//         <>
//           <h3>Welcome {user.email}</h3>
//           <button onClick={logout}>Logout</button>
//           <input
//             type="text"
//             placeholder="Enter note"
//             value={note}
//             onChange={(e) => setNote(e.target.value)}
//           />

//           <button onClick={addNote}>Add Note</button>

//           <ul style={{ listStyle: "none", padding: 0 }}>
//             {notes.map((n) => (
//               <li key={n.id} style={{ marginBottom: "10px" }}>
//                 {n.text}
//                 <button
//                   onClick={() => deleteNote(n.id)}
//                   style={{ marginLeft: "10px" }}
//                 >
//                   Delete
//                 </button>
//               </li>
//             ))}
//           </ul>
//         </>
//       ) : (
//         <>
//           <input
//             type="email"
//             placeholder="Enter Email"
//             onChange={(e) => setEmail(e.target.value)}
//           />
//           <br />
//           <br />

//           <input
//             type="password"
//             placeholder="Enter Password"
//             onChange={(e) => setPassword(e.target.value)}
//           />
//           <br />
//           <br />

//           <button onClick={signup}>Sign Up</button>
//           <button onClick={login}>Login</button>
//         </>
//       )}
//     </div>
//   );
// }

// export default App;

import { useEffect, useState } from "react";
import { useAuth } from "react-oidc-context";

function App() {
  const [notes, setNotes] = useState([]);
  const [note, setNote] = useState("");
  const auth = useAuth();

  useEffect(() => {
    if (auth.isAuthenticated) {
      getNotes();
    }
  }, [auth.isAuthenticated]);

  const addNote = async () => {
    const userId = auth.user?.profile.email;
    const response = await fetch(
      "https://hy4zhsmdod.execute-api.eu-north-1.amazonaws.com/dev/notesFunction",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: userId,
          noteId: Date.now().toString(),
          content: note,
        }),
      },
    );

    await response.json();
    getNotes();
  };

  const getNotes = async () => {
    try {
      const userId = auth.user?.profile.email;

      const res = await fetch(
        `https://hy4zhsmdod.execute-api.eu-north-1.amazonaws.com/dev/notesFunction?userId=${userId}`,
      );

      if (!res.ok) {
        console.log("API Error:", res.status);
        return;
      }

      const data = await res.json();
      console.log("GET DATA:", data);

      setNotes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log("Fetch Error:", err);
    }
  };

  const deleteNote = async (noteId) => {
    const userId = auth.user?.profile.email;

    await fetch(
      "https://hy4zhsmdod.execute-api.eu-north-1.amazonaws.com/dev/notesFunction",
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: userId,
          notesID: noteId,
        }),
      },
    );

    getNotes(); // refresh list
  };

  if (auth.isLoading) {
    return <div>Loading...</div>;
  }

  if (auth.error) {
    return <div>Error: {auth.error.message}</div>;
  }

  // if (!auth.isAuthenticated) {
  //   auth.signinRedirect();
  // }

  if (!auth.isAuthenticated && !auth.isLoading) {
    return <button onClick={() => auth.signinRedirect()}>Login</button>;
  }

  const signOutRedirect = () => {
    const clientId = "51u6obnd02bi8sngrskn2b5buq";
    const logoutUri = window.location.origin;
    auth.removeUser();

    const cognitoDomain =
      "https://eu-north-1igtnv2o37.auth.eu-north-1.amazoncognito.com";

    const logoutUrl = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(logoutUri)}`;

    console.log("Logout URL:", logoutUrl); // 👈 check this in console

    window.location.href = logoutUrl;
  };
  if (auth.isAuthenticated) {
    return (
      <div>
        <h2>Welcome {auth.user?.profile.email}</h2>
        <button onClick={() => signOutRedirect()}>Logout</button>
        {/* <button onClick={addNote}>Add Note (AWS)</button> */}
        {/* <ul>
          {notes.map((note) => (
            <li key={note.noteId}>{note.content}</li>
            // <li key={note.noteId + Math.random()}></li>
          ))}
        </ul> */}
        <h2>My Notes</h2>

        <input
          type="text"
          placeholder="Enter note..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <button onClick={addNote}>Add Note</button>

        <ul>
          {notes.map((note) => (
            <li key={note.notesID}>
              {note.content}
              <button onClick={() => deleteNote(note.noteId)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <button onClick={() => auth.signinRedirect()}>
        Login with AWS Cognito
      </button>
    </div>
  );
}

export default App;
