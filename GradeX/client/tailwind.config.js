export default {
    content:['./index.html','./src/**/*.{js,jsx}'],
    theme:{
        extend:{
            colors:{
                paper:'#F5F2EA',
                sheet:'#FCFBF7',
                ink:'#1C1B19',
                muted:'#6B675F',
                line:'#D9D4C7',
                brand:'#A93226',
                branddark:'#8C281E',
                ok:'#2F6B3B'
            },
            fontFamily:{
                display:['Newsreader','Georgia','serif'],
                sans:['"Hanken Grotesk"','Arial','sans-serif'],
                mono:['"JetBrains Mono"','Consolas','monospace']
            }
        }
    },
    plugins:[]
}
