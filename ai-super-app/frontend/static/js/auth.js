function login(){
    let username = document.getElementById("user").value;
    let password = document.getElementById("pass").value;

    fetch("/login", {
        method:"POST",
        headers: {
            "Content-Type":"application/json"
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    })
    .then(res => res.json())
    .then(data => {
        if(data.status === "success"){
            window.location.href = "/app";
        } else {
            alert("Login Failed ❌");
        }
    });
}

function signup(){
    let username = document.getElementById("user").value;
    let password = document.getElementById("pass").value;

    fetch("/signup", {
        method:"POST",
        headers: {
            "Content-Type":"application/json"
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    })
    .then(res => res.json())
    .then(data => {
        console.log("Signup response:", data);

        if(data.status === "success"){
            // 🔥 FORCE REDIRECT
            window.location.replace("/app");
        } else {
            alert("Signup Failed");
        }
    })
    .catch(err => console.error(err));
}