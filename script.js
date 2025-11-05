// Supabase Configuration - REPLACE WITH YOUR CREDENTIALS
const SUPABASE_URL = 'https://jfttcierhgrfxvqutzih.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpmdHRjaWVyaGdyZnh2cXV0emloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyMDE5NzgsImV4cCI6MjA3Nzc3Nzk3OH0.BrAMueUDIrsiz3TqknaSmD-OSxp_vjU-Ybs4sYWhb7U';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let currentFilter = 'all';
let currentUser = null;

// Initialize app
window.onload = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        currentUser = session.user;
        showTodoSection();
        loadTodos();
    }
};

// Authentication Functions
async function signUp() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!email || !password) {
        alert('Please enter email and password');
        return;
    }

    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
    });

    if (error) {
        alert('Error: ' + error.message);
    } else {
        alert('Sign up successful! Please check your email for verification.');
    }
}

async function signIn() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!email || !password) {
        alert('Please enter email and password');
        return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });

    if (error) {
        alert('Error: ' + error.message);
    } else {
        currentUser = data.user;
        showTodoSection();
        loadTodos();
    }
}

async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (!error) {
        currentUser = null;
        showAuthSection();
    }
}

function showTodoSection() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('todo-section').style.display = 'block';
    document.getElementById('user-email').textContent = currentUser.email;
}

function showAuthSection() {
    document.getElementById('auth-section').style.display = 'flex';
    document.getElementById('todo-section').style.display = 'none';
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
}

// Todo Functions
async function loadTodos() {
    const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error loading todos:', error);
        return;
    }

    displayTodos(data);
}

async function addTodo() {
    const input = document.getElementById('todo-input');
    const text = input.value.trim();

    if (!text) {
        alert('Please enter a todo');
        return;
    }

    const { data, error } = await supabase
        .from('todos')
        .insert([
            {
                text: text,
                user_id: currentUser.id,
                completed: false
            }
        ])
        .select();

    if (error) {
        console.error('Error adding todo:', error);
        alert('Error adding todo');
    } else {
        input.value = '';
        loadTodos();
    }
}

async function toggleTodo(id, completed) {
    const { error } = await supabase
        .from('todos')
        .update({ completed: !completed })
        .eq('id', id);

    if (error) {
        console.error('Error updating todo:', error);
    } else {
        loadTodos();
    }
}

async function deleteTodo(id) {
    const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting todo:', error);
    } else {
        loadTodos();
    }
}

async function clearCompleted() {
    const { error } = await supabase
        .from('todos')
        .delete()
        .eq('user_id', currentUser.id)
        .eq('completed', true);

    if (error) {
        console.error('Error clearing completed:', error);
    } else {
        loadTodos();
    }
}

function displayTodos(todos) {
    const todoList = document.getElementById('todo-list');
    todoList.innerHTML = '';

    let filteredTodos = todos;
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        const time = new Date(todo.created_at).toLocaleString();
        
        li.innerHTML = `
            <input type="checkbox" class="todo-checkbox" 
                   ${todo.completed ? 'checked' : ''} 
                   onchange="toggleTodo(${todo.id}, ${todo.completed})">
            <span class="todo-text">${todo.text}</span>
            <span class="todo-time">${time}</span>
            <button class="btn-delete" onclick="deleteTodo(${todo.id})">Delete</button>
        `;
        
        todoList.appendChild(li);
    });

    updateStats(todos);
}

function updateStats(todos) {
    const activeTodos = todos.filter(todo => !todo.completed).length;
    document.getElementById('todo-count').textContent = 
        `${activeTodos} task${activeTodos !== 1 ? 's' : ''} remaining`;
}

function filterTodos(filter) {
    currentFilter = filter;
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });
    
    loadTodos();
}

// Enter key support
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('todo-input')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
    
    document.getElementById('password')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            signIn();
        }
    });
});
