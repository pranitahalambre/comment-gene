const cl = console.log;

const spinner = document.getElementById('spinner');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const COMMENT_URL = `${BASE_URL}/comments`;

const commentForm = document.getElementById('commentForm');

const nameControl = document.getElementById('name');
const emailControl = document.getElementById('email');
const bodyControl = document.getElementById('body');

const addCommentBtn = document.getElementById('addCommentBtn');
const updateCommentBtn = document.getElementById('updateCommentBtn');


function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000,
        showConfirmButton: false
    });
}

function showSpinner() {
    spinner.classList.remove('d-none');
}

function hideSpinner() {
    spinner.classList.add('d-none');
}


function apiCall(method, url, body = null, successCb) {

    let xhr = new XMLHttpRequest();

    xhr.open(method, url, true);

    xhr.setRequestHeader('Content-Type', 'application/json');

    showSpinner();

    xhr.send(body ? JSON.stringify(body) : null);

    xhr.onload = function () {

        hideSpinner();

        if (xhr.status >= 200 && xhr.status < 300) {

            let response = xhr.response
                ? JSON.parse(xhr.response)
                : {};

            successCb(response);

        } else {
            snackbar('Something went wrong', 'error');
        }
    };

    xhr.onerror = function () {
        hideSpinner();
        snackbar('Network Error', 'error');
    };
}

function createCommentTableRows(arr) {

    const commentContainer =
        document.getElementById('commentContainer');

    let result = '';

    arr.forEach(comment => {

        result += `
            <tr id="${comment.id}">
                <td>${comment.id}</td>
                <td>${comment.name}</td>
                <td>${comment.email}</td>
                <td>${comment.body}</td>
                <td>
                    <button
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-primary">
                        Edit
                    </button>

                    <button
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-danger">
                        Remove
                    </button>
                </td>
            </tr>`;
    });

    commentContainer.innerHTML = result;
}


function fetchComments() {

    apiCall(
        'GET',
        COMMENT_URL,
        null,
        function (data) {
            createCommentTableRows(data.reverse());
        }
    );
}

fetchComments();


function onCommentSubmit(e) {

    e.preventDefault();

    let COMMENT_OBJ = {
        name: nameControl.value,
        email: emailControl.value,
        body: bodyControl.value
    };

    apiCall(
        'POST',
        COMMENT_URL,
        COMMENT_OBJ,
        function (res) {

            let row = document.createElement('tr');

            row.id = res.id;

            row.innerHTML = `
                <td>${res.id}</td>
                <td>${COMMENT_OBJ.name}</td>
                <td>${COMMENT_OBJ.email}</td>
                <td>${COMMENT_OBJ.body}</td>
                <td>
                    <button
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-primary">
                        Edit
                    </button>

                    <button
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-danger">
                        Remove
                    </button>
                </td>`;

            document
                .getElementById('commentContainer')
                .prepend(row);

            commentForm.reset();

            snackbar(
                'Comment Added Successfully',
                'success'
            );
        }
    );
}


function onEdit(ele) {

    let EDIT_ID = ele.closest('tr').id;

    localStorage.setItem(
        'EDIT_ID',
        EDIT_ID
    );

    apiCall(
        'GET',
        `${COMMENT_URL}/${EDIT_ID}`,
        null,
        function (res) {

            nameControl.value = res.name;
            emailControl.value = res.email;
            bodyControl.value = res.body;

            addCommentBtn.classList.add('d-none');
            updateCommentBtn.classList.remove('d-none');
        }
    );
}

function onCommentUpdate() {

    let UPDATE_ID =
        localStorage.getItem('EDIT_ID');

    let UPDATE_OBJ = {
        name: nameControl.value,
        email: emailControl.value,
        body: bodyControl.value
    };

    apiCall(
        'PATCH',
        `${COMMENT_URL}/${UPDATE_ID}`,
        UPDATE_OBJ,
        function () {

            let row =
                document.getElementById(UPDATE_ID);

            row.children[1].innerText =
                UPDATE_OBJ.name;

            row.children[2].innerText =
                UPDATE_OBJ.email;

            row.children[3].innerText =
                UPDATE_OBJ.body;

            commentForm.reset();

            addCommentBtn.classList.remove('d-none');
            updateCommentBtn.classList.add('d-none');

            snackbar(
                'Comment Updated Successfully',
                'success'
            );
        }
    );
}

function onRemove(ele) {

    let REMOVE_ID =
        ele.closest('tr').id;

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this comment?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove'
    })
    .then(result => {

        if (result.isConfirmed) {

            apiCall(
                'DELETE',
                `${COMMENT_URL}/${REMOVE_ID}`,
                null,
                function () {

                    ele.closest('tr').remove();

                    snackbar(
                        'Comment Removed Successfully',
                        'success'
                    );
                }
            );
        }
    });
}


commentForm.addEventListener('submit',onCommentSubmit);
updateCommentBtn.addEventListener('click',onCommentUpdate);