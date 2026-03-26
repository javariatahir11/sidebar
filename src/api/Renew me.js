await axios.put(`http://localhost:2000/custumer/${customer._id}`,{
  status: "Running"
})