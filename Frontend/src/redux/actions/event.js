import axios from "axios";
import { server } from "../../server";
import { getApiErrorMessage } from "../../utils/apiError";
export const createevent = (newForm)=> async (dispatch) => {
  try{
    dispatch({
      type : "eventCreateRequest",
    });

    const config = {
      headers : {
        "Content-Type" : "multipart/form-data"
      },
      // /event/create-event requires the seller cookie. A global axios
      // default also sets this, but state it here so the call does not
      // depend on that default staying in place.
      withCredentials : true
    }
    const {data} = await axios.post(`${server}/event/create-event`,newForm,config);
    dispatch({
      type : "eventCreateSuccess",
      payload : data.event
    })
  }
  catch (error){
    dispatch({
      type : "eventCreateFailure",
      payload : getApiErrorMessage(error)
    })
  }
}


export const getAllevents = (id) =>async(dispatch)=>{
  try {
    dispatch({
      type : "getAlleventsshopRequest"
    })

    // Guard against requesting `/get-all-events/undefined`.
    if (!id) {
      dispatch({ type : "getAlleventsshopSuccess", payload : [] });
      return;
    }

    const {data} = await axios.get(`${server}/event/get-all-events/${id}`);
    dispatch({
      type : "getAlleventsshopSuccess",
      payload : data.events
    })
  } catch (error) {
    dispatch({
      type : "getAlleventsshopFailure",
      payload : getApiErrorMessage(error)
    })
  }
}

export const deleteevent = (id) =>async (dispatch) => {
  try {
    dispatch({
      type : "deleteeventRequest"
    })
    const {data} = await axios.delete(`${server}/event/delete-event/${id}`,{
      withCredentials : true
    });
    dispatch({
      type : "deleteeventSuccess",
      payload : data.message
    })
  } catch (error) {
    dispatch({
      type : "deleteeventFailure",
      payload : getApiErrorMessage(error)
    })
  }
}



export const getallevents = () =>async (dispatch) => {
  try {
    dispatch({
      type : "getallEventsRequest",
    })
    const {data} = await axios.get(`${server}/event/getallevents`);
    dispatch({
      type : "getallEventsSuccess",
      payload : data.events
    })
  } catch (error) {
    dispatch({
      type : "getallEventsFailure",
      payload : getApiErrorMessage(error)
    })
  }
}