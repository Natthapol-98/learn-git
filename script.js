(() => {
	const STORAGE_KEY = 'todos-v1'
	const $newTodo = document.getElementById('newTodo')
	const $addBtn = document.getElementById('addBtn')
	const $list = document.getElementById('list')
	const $count = document.getElementById('count')
	const $filters = document.querySelectorAll('.filter')

	let todos = loadTodos()
	let filter = 'all'

	function loadTodos(){
		try{
			return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
		}catch(e){
			return []
		}
	}

	function saveTodos(){
		localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
	}

	function addTodo(text){
		const t = {id: Date.now(), text: text.trim(), completed: false}
		if(!t.text) return
		todos.unshift(t)
		saveTodos()
		render()
	}

	function toggleComplete(id){
		const it = todos.find(t => t.id === id)
		if(it){ it.completed = !it.completed; saveTodos(); render() }
	}

	function deleteTodo(id){
		todos = todos.filter(t => t.id !== id)
		saveTodos(); render()
	}

	function updateText(id, newText){
		const it = todos.find(t => t.id === id)
		if(it){ it.text = newText.trim(); saveTodos(); render() }
	}

	function render(){
		$list.innerHTML = ''
		const visible = todos.filter(t =>
			filter === 'all' ? true : (filter === 'active' ? !t.completed : t.completed)
		)

		visible.forEach(t => {
			const li = document.createElement('li')
			li.className = t.completed ? 'completed' : ''
			li.dataset.id = t.id

			const checkbox = document.createElement('input')
			checkbox.type = 'checkbox'
			checkbox.checked = t.completed
			checkbox.setAttribute('aria-label','ทำเครื่องหมายว่าเสร็จแล้ว')
			checkbox.addEventListener('change', ()=> toggleComplete(t.id))

			const span = document.createElement('div')
			span.className = 'todo-item-text'
			span.textContent = t.text
			span.title = 'ดับเบิลคลิกเพื่อแก้ไข'
			span.addEventListener('dblclick', ()=> startEdit(li, t))

			const actions = document.createElement('div')
			actions.className = 'actions'

			const editBtn = document.createElement('button')
			editBtn.className = 'btn'
			editBtn.textContent = 'แก้ไข'
			editBtn.addEventListener('click', ()=> startEdit(li, t))

			const delBtn = document.createElement('button')
			delBtn.className = 'btn'
			delBtn.textContent = 'ลบ'
			delBtn.addEventListener('click', ()=> deleteTodo(t.id))

			actions.appendChild(editBtn)
			actions.appendChild(delBtn)

			li.appendChild(checkbox)
			li.appendChild(span)
			li.appendChild(actions)

			$list.appendChild(li)
		})

		const remaining = todos.filter(t => !t.completed).length
		$count.textContent = remaining
	}

	function startEdit(li, t){
		const input = document.createElement('input')
		input.className = 'edit-input'
		input.value = t.text
		li.innerHTML = ''
		li.appendChild(input)
		input.focus()

		function commit(){
			const v = input.value.trim()
			if(v) updateText(t.id, v)
			else deleteTodo(t.id)
		}

		input.addEventListener('blur', commit, {once:true})
		input.addEventListener('keydown', (e)=>{
			if(e.key === 'Enter') input.blur()
			if(e.key === 'Escape') render()
		})
	}

	// Events
	$addBtn.addEventListener('click', ()=>{ addTodo($newTodo.value); $newTodo.value='' })
	$newTodo.addEventListener('keydown', (e)=>{ if(e.key==='Enter'){ addTodo($newTodo.value); $newTodo.value=''} })

	document.querySelectorAll('.filter').forEach(btn => {
		btn.addEventListener('click', ()=>{
			document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'))
			btn.classList.add('active')
			filter = btn.dataset.filter
			render()
		})
	})

	// initial render
	render()
})();

