/**
 * src/components/Note.jsx
 * Single note card - now uses UUID id instead of array index
 */
import React from "react";
import DeleteIcon from "@mui/icons-material/Delete";
import Zoom from "@mui/material/Zoom";

function Note(props) {
  function handleClick() {
    props.onDelete(props.id); // passes UUID instead of index
  }

  return (
    <div className="note">
      <h1>{props.title}</h1>
      <p>{props.content}</p>
      <Zoom in={true}>
        <button onClick={handleClick}>
          <DeleteIcon />
        </button>
      </Zoom>
    </div>
  );
}

export default Note;
