package query

import (
	"context"
	"testing"

	"github.com/google/go-github/v45/github"

	"github.com/migueleliasweb/go-github-mock/src/mock"
	"github.com/stretchr/testify/assert"
)

func TestQuerySearchCodes(t *testing.T) {
	assert := assert.New(t)

	f := false
	mockedUserA := github.User{Login: github.String("userA")}
	mockedUserB := github.User{Login: github.String("userB")}
	mockedRepoA := github.Repository{
		Fork:    &f,
		HTMLURL: github.String("URLA"),
		Name:    github.String("repoA"),
		Owner:   &mockedUserA,
		Private: &f,
	}
	mockedRepoB := github.Repository{
		Fork:    &f,
		HTMLURL: github.String("URLB"),
		Name:    github.String("repoB"),
		Owner:   &mockedUserB,
		Private: &f,
	}
	mockedCodeResultA := github.CodeResult{
		Path:       github.String("pathA/test.txt"),
		Repository: &mockedRepoA,
		SHA:        github.String("SHAA"),
	}
	mockedCodeResultB := github.CodeResult{
		Path:       github.String("pathB/test.txt"),
		Repository: &mockedRepoB,
		SHA:        github.String("SHAB"),
	}
	mockedCodeResultC := github.CodeResult{
		Path:       github.String("pathC/other.txt"),
		Repository: &mockedRepoB,
		SHA:        github.String("SHAC"),
	}
	mockedCodeResults := []*github.CodeResult{
		&mockedCodeResultA,
		&mockedCodeResultB,
		&mockedCodeResultC,
	}

	mockedClient := mock.NewMockedHTTPClient(
		mock.WithRequestMatch(
			mock.GetSearchCode,
			github.CodeSearchResult{
				Total:       github.Int(1001),
				CodeResults: mockedCodeResults,
			},
		),
	)
	ctx := context.Background()
	queryContext := Context{Client: github.NewClient(mockedClient), Ctx: &ctx}

	r, maxPage, err := QuerySearchCodes(&queryContext, "test.txt", 100, 0, 100)
	assert.Equal(nil, err)
	assert.Equal(11, maxPage)
	expected := []SearchCodeItem{
		{
			User: "userA",
			Name: "repoA",
			URL:  "URLA",
			Path: "pathA/test.txt",
			SHA:  "SHAA",
		},
		{
			User: "userB",
			Name: "repoB",
			URL:  "URLB",
			Path: "pathB/test.txt",
			SHA:  "SHAB",
		},
	}
	assert.Equal(expected, r)
	assert.Equal(true, queryContext.RateLimiter.SearchLast429.IsZero())
	assert.Equal(false, queryContext.RateLimiter.SearchLastQuery.IsZero())
	assert.Equal(true, queryContext.RateLimiter.CoreLast429.IsZero())
	assert.Equal(true, queryContext.RateLimiter.CoreLastQuery.IsZero())
}
