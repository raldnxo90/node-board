const Board = require('../models/Board');

// 게시글 DB에 저장
async function createBoard({title, content, author, category, file}){

    const fileName = file ? file.filename : null;
    console.log('서비스')
    console.log(file)
    console.log(fileName);
    const newBoard = new Board({
        title, 
        content, 
        author, 
        category,
        file: fileName
    });
    await newBoard.save();
}

// DB에서 카테고리 매개변수와 일치하는 모든 게시글 가져오기
async function getBoardByCategory(category, page){
    const limit = 10;
    const skip = (page - 1) * limit;
    // 1페이지: 0, 2페이지: 10, 3페이지: 20
    const totalBoards = await Board.countDocuments({category : category});
    //게시글 개수
    const totalPages = Math.ceil(totalBoards/limit);
    //전체 페이지 수(올림처리), 게시글이 10개 미만이면 1페이지/게시글이 20개 미만이면 2페이지 계산
    const boards = await Board.find({category: category})
                        .populate('author', 'name')
                        .sort({createdAt : -1})// 최신순 정렬
                        .skip(skip) //앞의 게시글을 건너뜀
                        .limit(limit);//10개의 게시글만 가져오기

    return {boards, totalPages, currentPage: page};
}

// DB에서 게시글 ID와 일치하는 특정 게시글 가져오기
async function getBoardById(boardId){
    const board = await Board.findById(boardId)
                            .populate('author', 'name');
    if(!board){
        const error = new Error('해당 게시글이 존재하지 않습니다');
        error.status = 404;
        throw error;
    }
    return board;
}

//DB에서 특정 게시글 수정하기
async function updateBoard(boardId, {title, content}){
    await Board.findByIdAndUpdate(boardId, {title, content});
}

//DB에서 특정 게시글 삭제하기
async function deleteBoard(boardId){
    await Board.findByIdAndDelete(boardId);
}

//카테고리와 상관없이 최신글 6개 가져오기
async function getMainBoards(){
    const mainBoard = await Board.find({})
                .populate('author', 'name')
                .sort({createdAt : -1})
                .limit(6);
                
    return mainBoard;
}

module.exports = {createBoard, getBoardByCategory, getBoardById, updateBoard, deleteBoard, getMainBoards};